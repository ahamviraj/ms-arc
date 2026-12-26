"""Backend security guard, rate limiting, PoW challenge, and sanitization for Ms. Arc."""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import re
import secrets
import time
from collections import defaultdict, deque
from pathlib import Path
from typing import Any

DEFAULT_ALLOWED_ORIGINS = {
    "https://ahamviraj.github.io",
    "https://zyron.github.io",
}

EMAIL_RE = re.compile(r"^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$")
PHONE_RE = re.compile(r"^[+\d\s().\-]{7,25}$")
URL_SPAM_RE = re.compile(r"(https?://|www\.|discord\.gg/|discord\.com/invite/|t\.me/)", re.IGNORECASE)
CONTROL_CHARS_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u200b-\u200f\u202a-\u202e\ufeff]")
MENTION_RE = re.compile(r"@(everyone|here)|<@[!&]?\d+>")


def security_headers(origin: str | None = None) -> dict[str, str]:
    """Return strict HTTP security and CORS headers for API responses."""
    headers = {
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "no-referrer",
        "Cache-Control": "no-store",
        "Content-Security-Policy": "default-src 'none'",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Vary": "Origin",
    }
    if origin and is_origin_allowed(origin):
        headers["Access-Control-Allow-Origin"] = origin
    return headers


def is_origin_allowed(origin: str | None) -> bool:
    """Check whether an Origin header is permitted by the CORS allowlist."""
    if not origin:
        return False
    cleaned = origin.strip().rstrip("/")
    if cleaned in DEFAULT_ALLOWED_ORIGINS:
        return True
    extra = os.getenv("ALLOWED_ORIGINS", "")
    for item in extra.split(","):
        candidate = item.strip().rstrip("/")
        if candidate and cleaned == candidate:
            return True
    if re.fullmatch(r"http://(localhost|127\.0\.0\.1)(:\d+)?", cleaned):
        return True
    return False


def get_client_ip(headers: Any, peername: Any = None) -> str:
    """Extract client IP safely from X-Forwarded-For or socket peername."""
    xff = headers.get("X-Forwarded-For") if headers else None
    if xff:
        first = str(xff).split(",")[0].strip()
        if first:
            return first[:64]
    if isinstance(peername, (tuple, list)) and peername:
        return str(peername[0])[:64]
    return "unknown"


def clean_text(value: Any, max_len: int) -> str:
    """Strip control characters, collapse excess whitespace, and neutralize Discord mentions."""
    text = CONTROL_CHARS_RE.sub("", str(value or "")).strip()
    text = re.sub(r"\s+", " ", text)
    text = MENTION_RE.sub(lambda m: m.group(0).replace("@", "@\u200b"), text)
    return text[:max_len]


def _has_leading_zero_bits(digest: bytes, bits: int) -> bool:
    """Return True if SHA-256 digest starts with at least `bits` zero bits."""
    full_bytes, rem_bits = divmod(bits, 8)
    for idx in range(full_bytes):
        if digest[idx] != 0:
            return False
    if rem_bits:
        mask = (0xFF << (8 - rem_bits)) & 0xFF
        if digest[full_bytes] & mask:
            return False
    return True


class SecurityGuard:
    """In-memory rate limiter, PoW challenge verifier, and fallback queue manager."""

    def __init__(
        self,
        secret: str | None = None,
        fallback_file: Path | None = None,
    ) -> None:
        raw_secret = secret or os.getenv("ONBOARDING_SECRET") or os.getenv("DISCORD_TOKEN") or secrets.token_hex(32)
        self._key = hashlib.sha256(raw_secret.encode("utf-8")).digest()
        self.fallback_file = fallback_file

        self._ip_requests: dict[str, deque[float]] = defaultdict(deque)
        self._ip_challenges: dict[str, deque[float]] = defaultdict(deque)
        self._ip_fallback_uses: dict[str, deque[float]] = defaultdict(deque)
        self._ip_violations: dict[str, deque[float]] = defaultdict(deque)
        self._banned_until: dict[str, float] = {}
        self._global_requests: deque[float] = deque()
        self._email_last_seen: dict[str, float] = {}
        self._used_nonces: dict[str, float] = {}

    def _prune(self, now: float) -> None:
        """Remove expired entries from sliding windows and replay caches."""
        for store, window in (
            (self._ip_requests, 600.0),
            (self._ip_challenges, 600.0),
            (self._ip_fallback_uses, 600.0),
            (self._ip_violations, 900.0),
        ):
            for ip in list(store.keys()):
                dq = store[ip]
                while dq and now - dq[0] > window:
                    dq.popleft()
                if not dq:
                    del store[ip]

        while self._global_requests and now - self._global_requests[0] > 120.0:
            self._global_requests.popleft()

        for ip in list(self._banned_until.keys()):
            if now >= self._banned_until[ip]:
                del self._banned_until[ip]

        for email in list(self._email_last_seen.keys()):
            if now - self._email_last_seen[email] > 900.0:
                del self._email_last_seen[email]

        for nonce in list(self._used_nonces.keys()):
            if now - self._used_nonces[nonce] > 600.0:
                del self._used_nonces[nonce]

    def is_elevated_mode(self, now: float | None = None) -> bool:
        """Return True when global submission volume indicates a spike or raid."""
        now = now or time.time()
        self._prune(now)
        return len(self._global_requests) >= 10

    def record_violation(self, ip: str, weight: int = 1) -> None:
        """Record a security violation and ban the IP temporarily after repeated abuse."""
        now = time.time()
        self._prune(now)
        for _ in range(weight):
            self._ip_violations[ip].append(now)
        if len(self._ip_violations[ip]) >= 3:
            self._banned_until[ip] = now + 900.0

    def check_challenge_rate(self, ip: str) -> tuple[bool, int]:
        """Rate-limit challenge generation per IP."""
        now = time.time()
        self._prune(now)
        if ip in self._banned_until:
            return False, max(1, int(self._banned_until[ip] - now))
        dq = self._ip_challenges[ip]
        if len(dq) >= 15:
            return False, 60
        dq.append(now)
        return True, 0

    def check_submission_rate(self, ip: str) -> tuple[bool, str, int, int]:
        """Check IP ban, per-IP burst/window limits, and global circuit breaker."""
        now = time.time()
        self._prune(now)

        if ip in self._banned_until:
            retry = max(1, int(self._banned_until[ip] - now))
            return False, "Temporarily blocked due to suspicious activity.", 429, retry

        if len(self._global_requests) >= 40:
            return False, "Server is busy protecting against traffic spike. Try again shortly.", 503, 60

        dq = self._ip_requests[ip]
        recent_burst = sum(1 for ts in dq if now - ts <= 60.0)
        if recent_burst >= 3:
            self.record_violation(ip, weight=1)
            return False, "Too many requests. Please wait a minute before trying again.", 429, 60
        if len(dq) >= 6:
            self.record_violation(ip, weight=1)
            return False, "Submission limit reached. Please try again in 10 minutes.", 429, 600

        dq.append(now)
        self._global_requests.append(now)
        return True, "", 200, 0

    def issue_challenge(self, ip: str) -> dict[str, Any]:
        """Issue a short-lived HMAC-signed SHA-256 Proof-of-Work challenge."""
        now = int(time.time())
        nonce = secrets.token_hex(16)
        difficulty = 15 if self.is_elevated_mode(float(now)) else 12
        msg = f"{nonce}:{now}:{difficulty}:{ip}".encode("utf-8")
        sig = hmac.new(self._key, msg, hashlib.sha256).hexdigest()
        return {"nonce": nonce, "ts": now, "difficulty": difficulty, "sig": sig}

    def issue_image_captcha(self, ip: str, image_url: str, text_code: str) -> dict[str, Any]:
        """Issue an HMAC-signed image CAPTCHA challenge without exposing the answer."""
        now = int(time.time())
        nonce = secrets.token_hex(16)
        ans_hash = hashlib.sha256(text_code.strip().upper().encode("utf-8")).hexdigest()
        msg = f"img:{nonce}:{now}:{ans_hash}:{ip}".encode("utf-8")
        sig = hmac.new(self._key, msg, hashlib.sha256).hexdigest()
        return {"image_url": image_url, "nonce": nonce, "ts": now, "sig": sig}

    def verify_bot_protection(self, payload: dict[str, Any], ip: str) -> tuple[bool, str, int]:
        """Verify honeypot, minimum human timing, image CAPTCHA, PoW challenge, or fallback."""
        now = time.time()
        self._prune(now)

        # 1. Honeypot check (must be empty)
        if str(payload.get("website", "")).strip():
            self.record_violation(ip, weight=3)
            return False, "Automated submission blocked.", 403

        # 2. Minimum form completion time check
        started_raw = payload.get("form_started_at")
        if started_raw is not None:
            try:
                started_ms = float(started_raw)
                elapsed_ms = (now * 1000.0) - started_ms
                if elapsed_ms < 2500:
                    self.record_violation(ip, weight=2)
                    return False, "Submitted too quickly. Please review your form and try again.", 400
            except (TypeError, ValueError):
                self.record_violation(ip, weight=1)
                return False, "Invalid timing metadata.", 400

        # 3a. Signed image CAPTCHA verification (bharat-saxena/captcha-images)
        cap_nonce = str(payload.get("captcha_nonce", "")).strip()
        cap_sig = str(payload.get("captcha_sig", "")).strip()
        cap_ans = str(payload.get("captcha_answer", "")).strip().upper()
        cap_ts_raw = payload.get("captcha_ts")
        if cap_nonce and cap_sig and cap_ans and cap_ts_raw is not None:
            try:
                cap_ts = int(cap_ts_raw)
            except (TypeError, ValueError):
                self.record_violation(ip, weight=1)
                return False, "Invalid CAPTCHA metadata.", 400
            if abs(now - cap_ts) > 600:
                return False, "CAPTCHA expired. Please refresh and try again.", 403
            if cap_nonce in self._used_nonces:
                self.record_violation(ip, weight=2)
                return False, "CAPTCHA already used. Please refresh and try again.", 403
            ans_hash = hashlib.sha256(cap_ans.encode("utf-8")).hexdigest()
            expected_msg = f"img:{cap_nonce}:{cap_ts}:{ans_hash}:{ip}".encode("utf-8")
            expected_sig = hmac.new(self._key, expected_msg, hashlib.sha256).hexdigest()
            if not hmac.compare_digest(cap_sig, expected_sig):
                self.record_violation(ip, weight=1)
                return False, "Incorrect CAPTCHA code. Please try again.", 403
            self._used_nonces[cap_nonce] = now
            return True, "", 200

        # 3b. Primary verification: signed SHA-256 Proof-of-Work challenge
        nonce = str(payload.get("challenge_nonce", "")).strip()
        sig = str(payload.get("challenge_sig", "")).strip()
        pow_sol = str(payload.get("pow_solution", "")).strip()
        ts_raw = payload.get("challenge_ts")
        diff_raw = payload.get("challenge_difficulty")

        if nonce and sig and pow_sol and ts_raw is not None and diff_raw is not None:
            try:
                ts = int(ts_raw)
                difficulty = int(diff_raw)
            except (TypeError, ValueError):
                self.record_violation(ip, weight=2)
                return False, "Invalid security challenge.", 403

            if abs(now - ts) > 600 or difficulty < 10 or difficulty > 24:
                return False, "Security challenge expired. Please retry.", 403

            expected_msg = f"{nonce}:{ts}:{difficulty}:{ip}".encode("utf-8")
            expected_sig = hmac.new(self._key, expected_msg, hashlib.sha256).hexdigest()
            if not hmac.compare_digest(sig, expected_sig):
                self.record_violation(ip, weight=2)
                return False, "Invalid security signature.", 403

            if nonce in self._used_nonces:
                self.record_violation(ip, weight=2)
                return False, "Security challenge already used.", 403

            digest = hashlib.sha256(f"{nonce}:{pow_sol}".encode("utf-8")).digest()
            if not _has_leading_zero_bits(digest, difficulty):
                self.record_violation(ip, weight=2)
                return False, "Proof-of-work verification failed.", 403

            self._used_nonces[nonce] = now
            return True, "", 200

        # 4. Security fallback: human math check when PoW/WebCrypto or /api/challenge is unavailable
        if self.is_elevated_mode(now):
            return False, "Security challenge required during high traffic.", 403

        fa_raw = payload.get("fallback_a")
        fb_raw = payload.get("fallback_b")
        fans_raw = payload.get("fallback_answer")
        if fa_raw is not None and fb_raw is not None and fans_raw is not None and started_raw is not None:
            try:
                fa = int(fa_raw)
                fb = int(fb_raw)
                fans = int(str(fans_raw).strip())
            except (TypeError, ValueError):
                self.record_violation(ip, weight=1)
                return False, "Invalid security fallback answer.", 400

            if not (1 <= fa <= 20 and 1 <= fb <= 20 and fans == fa + fb):
                self.record_violation(ip, weight=2)
                return False, "Human verification answer was incorrect.", 403

            fb_dq = self._ip_fallback_uses[ip]
            if len(fb_dq) >= 2:
                return False, "Fallback verification limit reached. Please try again later.", 429
            fb_dq.append(now)
            return True, "", 200

        self.record_violation(ip, weight=1)
        return False, "Missing security verification.", 403

    def validate_and_sanitize(
        self,
        payload: dict[str, Any],
        valid_squads: set[str],
    ) -> tuple[bool, dict[str, Any] | str, int]:
        """Validate schema, block spam links, enforce email cooldown, and sanitize fields."""
        name = clean_text(payload.get("name"), 80)
        email = clean_text(payload.get("email"), 120).lower()
        city = clean_text(payload.get("city"), 60)
        college = clean_text(payload.get("college"), 100)
        course = clean_text(payload.get("course"), 80)
        stream = clean_text(payload.get("stream"), 80)
        hobbies = clean_text(payload.get("hobbies"), 250)
        note = clean_text(payload.get("note"), 400)
        track = clean_text(payload.get("track"), 20)
        team = clean_text(payload.get("team") or "Nothing — just chill", 40)
        discord_handle = clean_text(payload.get("discord") or "Not provided", 50) or "Not provided"
        mobile = clean_text(payload.get("mobile") or "Not provided", 25) or "Not provided"

        if len(name) < 2 or not EMAIL_RE.match(email):
            return False, "Valid name and email are required.", 400

        now = time.time()
        self._prune(now)
        if email in self._email_last_seen:
            return False, "An application with this email was recently submitted.", 429

        try:
            age = int(str(payload.get("age", "")).strip())
        except ValueError:
            return False, "Age must be a number between 13 and 99.", 400
        if age < 13 or age > 99:
            return False, "Age must be between 13 and 99.", 400

        if mobile != "Not provided" and not PHONE_RE.match(mobile):
            return False, "Invalid mobile number format.", 400

        if track not in {"Tech", "Non-Tech"}:
            return False, "Invalid track selection.", 400

        allowed_teams = set(valid_squads) | {"Nothing — just chill"}
        if team not in allowed_teams:
            return False, "Invalid squad selection.", 400

        is_squad = team in valid_squads
        why_join = clean_text(payload.get("why_join"), 400) if is_squad else None
        team_job = clean_text(payload.get("team_job"), 300) if is_squad else None

        required_texts = [city, college, course, stream, hobbies, note]
        if any(len(item) < 1 for item in required_texts):
            return False, "Please fill in all required fields.", 400
        if is_squad and (not why_join or not team_job):
            return False, "Squad motivation and role are required.", 400

        spam_check_fields = [name, city, college, course, stream, hobbies, note, why_join or "", team_job or ""]
        if any(URL_SPAM_RE.search(field) for field in spam_check_fields):
            return False, "Links and invite URLs are not allowed in application fields.", 400

        self._email_last_seen[email] = now
        return True, {
            "discord": discord_handle,
            "name": name,
            "age": str(age),
            "city": city,
            "email": email,
            "mobile": mobile,
            "college": college,
            "course": course,
            "stream": stream,
            "hobbies": hobbies,
            "note": note,
            "track": track,
            "team": team,
            "why_join": why_join,
            "team_job": team_job,
        }, 200

    def validate_and_sanitize_hackathon(
        self,
        payload: dict[str, Any],
    ) -> tuple[bool, dict[str, Any] | str, int]:
        """Validate schema, enforce Duo-only rule, block spam links, and sanitize fields."""
        team_name = clean_text(payload.get("team_name"), 80)
        ps = clean_text(payload.get("problem_statement"), 300)
        idea = clean_text(payload.get("idea") or "", 400) or None

        m1_name = clean_text(payload.get("member1_name"), 80)
        m1_email = clean_text(payload.get("member1_email"), 120).lower()
        m1_phone = clean_text(payload.get("member1_phone"), 25)
        m1_school = clean_text(payload.get("member1_school"), 120)
        m1_grade = clean_text(payload.get("member1_grade"), 50)
        m1_gender = clean_text(payload.get("member1_gender"), 30)
        m1_portfolio = clean_text(payload.get("member1_portfolio") or "", 200) or None

        m2_name = clean_text(payload.get("member2_name"), 80)
        m2_email = clean_text(payload.get("member2_email"), 120).lower()
        m2_phone = clean_text(payload.get("member2_phone"), 25)
        m2_school = clean_text(payload.get("member2_school"), 120)
        m2_grade = clean_text(payload.get("member2_grade"), 50)
        m2_gender = clean_text(payload.get("member2_gender"), 30)
        m2_portfolio = clean_text(payload.get("member2_portfolio") or "", 200) or None

        try:
            m1_age = int(str(payload.get("member1_age", "")).strip())
            m2_age = int(str(payload.get("member2_age", "")).strip())
        except ValueError:
            return False, "Age must be a valid number (minimum 16) for both members.", 400
        if m1_age < 16 or m1_age > 99 or m2_age < 16 or m2_age > 99:
            return False, "Minimum age to participate is 16 for both duo members.", 400

        allowed_genders = {"Male", "Female", "Non-binary", "Prefer not to say"}
        if m1_gender not in allowed_genders or m2_gender not in allowed_genders:
            return False, "Please select a valid gender option for both members.", 400

        allowed_grades = {
            "8th Grade", "9th Grade", "10th Grade", "11th Grade", "12th Grade",
            "1st Year (College)", "Beginner Freelancer (Just Started)",
        }
        if m1_grade not in allowed_grades or m2_grade not in allowed_grades:
            return False, "Only school students (8th–12th), 1st-year college builders, or beginner freelancers are eligible.", 400

        if m1_grade == "Beginner Freelancer (Just Started)" and not m1_portfolio:
            return False, "Portfolio link is required for Member 1 (Beginner Freelancer).", 400
        if m2_grade == "Beginner Freelancer (Just Started)" and not m2_portfolio:
            return False, "Portfolio link is required for Member 2 (Beginner Freelancer).", 400

        for label, pf in (("Member 1", m1_portfolio), ("Member 2", m2_portfolio)):
            if pf:
                if not re.match(r"^https?://[^\s/$.?#].[^\s]*$", pf, re.IGNORECASE):
                    return False, f"{label} portfolio must be a valid http(s) URL.", 400
                if re.search(r"(discord\.gg/|discord\.com/invite/|t\.me/)", pf, re.IGNORECASE):
                    return False, f"{label} portfolio cannot be a chat invite link.", 400

        if len(team_name) < 2 or len(ps) < 3:
            return False, "Team name and problem statement are required.", 400

        required = [m1_name, m1_school, m1_grade, m2_name, m2_school, m2_grade]
        if any(len(v) < 2 for v in required):
            return False, "All fields for both duo members are required.", 400

        if not EMAIL_RE.match(m1_email) or not EMAIL_RE.match(m2_email):
            return False, "Valid email addresses are required for both members.", 400
        if m1_email == m2_email:
            return False, "Member 1 and Member 2 must be different people (no solo entries).", 400

        if not PHONE_RE.match(m1_phone) or not PHONE_RE.match(m2_phone):
            return False, "Valid phone numbers are required for both members.", 400

        now = time.time()
        self._prune(now)
        if m1_email in self._email_last_seen or m2_email in self._email_last_seen:
            return False, "One of these emails was recently registered.", 429

        spam_fields = [team_name, ps, m1_name, m1_school, m2_name, m2_school, idea or ""]
        if any(URL_SPAM_RE.search(f) for f in spam_fields):
            return False, "Links and invite URLs are not allowed in non-portfolio fields.", 400

        self._email_last_seen[m1_email] = now
        self._email_last_seen[m2_email] = now
        return True, {
            "team_name": team_name,
            "problem_statement": ps,
            "member1_name": m1_name,
            "member1_age": m1_age,
            "member1_gender": m1_gender,
            "member1_email": m1_email,
            "member1_phone": m1_phone,
            "member1_school": m1_school,
            "member1_grade": m1_grade,
            "member1_portfolio": m1_portfolio,
            "member2_name": m2_name,
            "member2_age": m2_age,
            "member2_gender": m2_gender,
            "member2_email": m2_email,
            "member2_phone": m2_phone,
            "member2_school": m2_school,
            "member2_grade": m2_grade,
            "member2_portfolio": m2_portfolio,
            "idea": idea,
        }, 200

    def save_fallback_submission(self, clean_data: dict[str, Any], reason: str) -> bool:
        """Persist validated submission locally if Discord delivery fails (capped at 100 entries)."""
        if not self.fallback_file:
            return False
        try:
            records: list[dict[str, Any]] = []
            if self.fallback_file.exists():
                loaded = json.loads(self.fallback_file.read_text(encoding="utf-8"))
                if isinstance(loaded, list):
                    records = loaded
            records.append({"ts": int(time.time()), "reason": reason, "data": clean_data})
            records = records[-100:]
            self.fallback_file.write_text(json.dumps(records, indent=2), encoding="utf-8")
            return True
        except Exception:
            return False
