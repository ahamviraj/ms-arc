# ZYRON Native Discord Onboarding Guide

This guide sets up **Discord Native Onboarding** (rules acceptance + Pre-Join & Post-Join questions + default channels), which works 24/7 with zero hosting. **BABU** (`babu_bot.py`) handles the 1-squad-at-a-time + leader approval flow in `#get-roles`, `#get-started`, `#tickets`, and `#🎨・pf-color`.

---

## Step 1: Enable Community Mode
1. Open **Server Settings** → **Enable Community** → **Get Started**.
2. Complete the checklist:
   - **Verified email required** + **Scan media content from all members**
   - **Rules or Guidelines channel**: select `#rules-and-info`
   - **Community Updates channel**: select `#staff-chat` (or `#mod-logs`)

---

## Step 2: Default Channels (`Server Settings → Onboarding → Default Channels`)
Select these channels so every new member sees them immediately:
- `#get-started`
- `#rules-and-info`
- `#announcements`
- `#get-roles`
- `#arrival-and-departure`
- `#general`
- `#media-and-clips`
- `#bot-commands`
- `#tickets`

*(Leave squad channels and `#staff-chat` / `#squad-requests` / `#mod-logs` unchecked.)*

---

## Step 3: Pre-Join Questions (3 More, Alongside Your Existing Announcement Ping Question)

### Pre-Join Q1 — Unlock Extra Sections *(Multiple Choice, Optional)*
- **Prompt:** `Which extra ZYRON sections do you want to unlock?`
- **Options:**
  - `🎨 Personalization (Intros, Colors & Levels)` → Assigns role **`@Personalization`**
  - `🎮 Fun & Games (OwO, Counting, Tree, Mudae, Cat)` → Assigns role **`@Fun & Games`**
  - `🎵 Music & Stream (Music Along & Watch Together)` → Assigns role **`@Music & Stream`**
  - `💬 Just the core chats for now` → *(no role)*

### Pre-Join Q2 — How Did You Find ZYRON? *(Single Choice, Required)*
- **Prompt:** `How did you join ZYRON?`
- **Options:**
  - `📱 From the ZYRON WhatsApp Community` → Assigns role **`@Member`**
  - `🎮 Invited by a Squad / Friend` → Assigns role **`@Member`**
  - `🌐 Exploring / New to ZYRON` → Assigns role **`@Member`**

### Pre-Join Q3 — Events & Suggestions *(Single Choice, Optional)*
- **Prompt:** `Want to see upcoming events and community suggestions?`
- **Options:**
  - `📅 Yes, show me Upcoming Events & Suggestions` → Adds channels **`#upcoming-events`**, **`#suggestions`**
  - `🔕 No thanks, keep my sidebar minimal` → *(no extra channels)*

---

## Step 4: Post-Join Questions (Shown in `Channels & Roles` After Joining)

### Post-Join Q1 — Profile Name Color *(Single Choice)*
- **Prompt:** `Pick a profile color for your name in ZYRON!`
- **Options:**
  - `❤️ Crimson Red` → Assigns **`@Crimson Red`**
  - `💙 Electric Blue` → Assigns **`@Electric Blue`**
  - `💜 Royal Purple` → Assigns **`@Royal Purple`**
  - `💛 Solar Gold` → Assigns **`@Solar Gold`**
  - `🩵 Cyber Cyan` → Assigns **`@Cyber Cyan`**
  - `🩷 Neon Pink` → Assigns **`@Neon Pink`**
  - `💚 Emerald Green` → Assigns **`@Emerald Green`**

### Post-Join Q2 — Favorite Fun & Game Channels *(Multiple Choice)*
- **Prompt:** `Which Fun & Game channels do you want to play in?`
- **Options:**
  - `👾 OwO & Mudae` → Assigns **`@Fun & Games`** + adds **`#👾・owo`**, **`#👼・mudae`**
  - `🔢 Counting & Water the Tree` → Assigns **`@Fun & Games`** + adds **`#🔢・counting`**, **`#🌳・water-the-tree`**
  - `🧞 Guess the Character, Transmitter & Cat` → Assigns **`@Fun & Games`** + adds **`#🧞・guess-the-character`**, **`#📻・transmitter`**, **`#🐱・cat`**

### Post-Join Q3 — What Do You Want to Do First? *(Multiple Choice)*
- **Prompt:** `What would you like to do next in ZYRON?`
- **Options:**
  - `🛡️ Request a ZYRON Squad (Arc, Astra, X, Nexus)` → Adds **`#get-roles`** *(uses BABU's leader approval flow)*
  - `🧾 Write an Introduction` → Assigns **`@Personalization`** + adds **`#🧾・introduction`**
  - `🎵 Join Music & Watch Together` → Assigns **`@Music & Stream`** + adds **`#🎵・music-along`**, **`#▶️・watch-together`**

---

## Step 5: Enable Onboarding
Click **Enable Onboarding** at the top of `Server Settings → Onboarding`!
