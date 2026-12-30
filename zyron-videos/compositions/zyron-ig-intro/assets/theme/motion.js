/* ZYRON Video Motion Primitives (GSAP 3.15+ · 60fps · 120 BPM) */
(function (global) {
  const ZYRON_BPM = 120;
  const BEAT_SEC = 60 / ZYRON_BPM; // 0.5s per beat

  function formatSMPTE(seconds, fps) {
    const totalFrames = Math.max(0, Math.floor(seconds * fps));
    const ff = totalFrames % fps;
    const totalSecs = Math.floor(totalFrames / fps);
    const ss = totalSecs % 60;
    const mm = Math.floor(totalSecs / 60) % 60;
    const hh = Math.floor(totalSecs / 3600);
    const pad = (n) => String(n).padStart(2, "0");
    return `${pad(hh)}:${pad(mm)}:${pad(ss)}:${pad(ff)}`;
  }

  function attachHUD(tl, opts) {
    const fps = (opts && opts.fps) || 60;
    const tcEl = document.querySelector("[data-hud-timecode]");
    const barEls = Array.from(document.querySelectorAll(".z-beat-bar"));
    const dotEls = Array.from(document.querySelectorAll(".z-hud-dot"));
    const sceneStarts = (opts && opts.sceneStarts) || [0];

    tl.eventCallback("onUpdate", function () {
      const t = tl.time();
      if (tcEl) tcEl.textContent = formatSMPTE(t, fps);

      // 120 BPM beat-bar pulse
      if (barEls.length) {
        const beatPhase = (t % BEAT_SEC) / BEAT_SEC;
        barEls.forEach((bar, idx) => {
          const wave = Math.abs(Math.sin((beatPhase + idx * 0.14) * Math.PI));
          bar.style.height = `${Math.round(5 + wave * 13)}px`;
        });
      }

      // Active scene progress dot
      if (dotEls.length && sceneStarts.length) {
        let activeIdx = 0;
        for (let i = 0; i < sceneStarts.length; i++) {
          if (t >= sceneStarts[i]) activeIdx = i;
        }
        dotEls.forEach((dot, idx) => {
          dot.classList.toggle("active", idx === activeIdx);
        });
      }
    });
  }

  function slamType(tl, target, at, opts) {
    const dur = (opts && opts.duration) || 0.42;
    return tl.fromTo(
      target,
      { y: 44, opacity: 0, scale: 0.96 },
      { y: 0, opacity: 1, scale: 1, duration: dur, ease: "expo.out" },
      at
    );
  }

  function pillToCard(tl, target, at, opts) {
    const dur = (opts && opts.duration) || 0.5;
    return tl.fromTo(
      target,
      { scaleX: 0.35, scaleY: 0.65, opacity: 0, borderRadius: "999px" },
      { scaleX: 1, scaleY: 1, opacity: 1, borderRadius: "20px", duration: dur, ease: "back.out(1.45)" },
      at
    );
  }

  function cursorClick(tl, cursorSel, targetBtnSel, x0, y0, x1, y1, at) {
    tl.set(cursorSel, { x: x0, y: y0, opacity: 1, scale: 1 }, at)
      .to(cursorSel, { x: x1, y: y1, duration: 0.45, ease: "power3.inOut" }, at)
      .to(cursorSel, { scale: 0.82, duration: 0.08, ease: "power2.in" }, at + 0.46)
      .to(targetBtnSel, { scale: 0.95, duration: 0.08, ease: "power2.in" }, at + 0.46)
      .to(cursorSel, { scale: 1, duration: 0.14, ease: "back.out(2)" }, at + 0.54)
      .to(targetBtnSel, { scale: 1, duration: 0.16, ease: "back.out(2)" }, at + 0.54);
  }

  global.ZyronMotion = {
    BEAT_SEC,
    attachHUD,
    slamType,
    pillToCard,
    cursorClick,
  };
})(window);
