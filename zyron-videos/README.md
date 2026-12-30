# ZYRON Videos (`zyron-videos/`)

Central video production workspace for **ZYRON Community**, combining **HyperFrames** (60fps code-first motion graphics) with **InVideo**, **Kling AI**, and **FFmpeg**.

---

## Folder Structure

```text
zyron-videos/
├── examples/             # Reference motion studies (1.mp4 – 7.mp4)
├── brand-assets/         # Synced from main: light/, dark/, cursors/
├── brand-theme-assets/   # Reusable ZYRON video theme system
│   ├── theme.css         # Light (#FAF9F6) & Dark (#090B10) tokens, Swiss-HUD, Lower-Thirds
│   ├── motion.js         # GSAP 60fps 120 BPM helpers (HUD, slamType, pillToCard, cursorClick)
│   ├── sfx/              # Synthesized WAV SFX (click.wav, thud.wav, whoosh.wav, beat-tick.wav)
│   └── stingers/         # Reusable intro-stinger.html & outro-qr.html
├── compositions/         # Multi-format HyperFrames compositions (9:16, 16:9, 1:1)
└── renders/              # Final exported MP4s
```

---

## Reference Analysis (`examples/1.mp4 – 7.mp4`)

- **`2.mp4` & `3.mp4`:** Swiss-HUD corner brackets, live `HH:MM:SS:FF` SMPTE timecode, `120 BPM` beat-bar visualizer, scene progress dots, and bold kinetic type slams.
- **`4.mp4` & `7.mp4`:** Tactile cursor-driven UI morphs (pill-to-card expansions, origami cursor click physics).
- **`6.mp4`:** Warm paper editorial pacing with crisp serif/sans hierarchy.

---

## Installed Video Tools & Plugins

- **HyperFrames CLI (`hyperframes-cli`):** Local 60fps HTML/GSAP → MP4 rendering (`node <SKILLS>/hyperframes/scripts/plugin-cli.mjs render`).
- **InVideo (`invideo` plugin):** Cloud timeline finishing, voice-over, captions & export.
- **Kling AI (`kling-ai` plugin) & Gemini API (`gemini-api` plugin):** AI video/B-roll & TTS when needed.
- **FFmpeg:** Local audio/video muxing and format conversion.
