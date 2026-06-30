# Baby Typing

A fullscreen, toddler-safe keyboard and touch experience where every letter reveals a familiar object. Inspired by [TinyFingers](https://tinyfingers.net), but with a learning twist: **A is for Apple**, **B is for Ball**, and so on.

Press keys, tap, or click — each letter shows a large uppercase letter with an emoji below, optional spoken labels, and gentle fade-out animations. Parents get a hidden settings panel; kids get chaos without breaking anything important.

## Features

- **Letter + emoji stacks** — Each keypress spawns a vertical stack (letter on top, emoji below) at a random position
- **Rotation** — Press the same letter again to cycle through multiple objects for that letter
- **Keyboard, touch, and mouse** — Works on laptops, tablets, and desktops
- **Background themes** — Starry night, ocean, farm, and space (parent-configurable)
- **Audio** — Optional text-to-speech labels and soothing note sounds
- **Parent panel** — Hold the top-left corner for 2 seconds, or type `parent`, to adjust settings
- **Session report** — Hold Esc for 3 seconds to finish a session and see a smash summary
- **PWA** — Works offline after the first load

## Getting started

**Requirements:** Node.js 18+

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (typically `http://localhost:5173`).

### Build for production

```bash
npm run build
npm run preview
```

The static output is in `dist/` and can be deployed to any static host.

## How to play

1. Click **Start smashing** to enter play mode (fullscreen is requested when supported).
2. Press any letter key (`a`–`z`) or tap/click the play area.
3. Watch letter–emoji pairs appear and fade away. The counter tracks keys smashed this session.

### Parent controls

| Action | How |
|--------|-----|
| Open settings | Hold top-left corner for 2s, or type `parent` |
| Close settings | **Back to play** or Escape |
| End session | Hold Esc for 3 seconds |

Settings include theme, letter visibility, TTS, note sounds, session reset, and exit fullscreen.

## Project structure

```
src/
  main.js              App entry, landing ↔ play ↔ report flow
  play.js              Play mode input and canvas
  stacks.js            Letter–emoji stack rendering
  parent-panel.js      Hidden parent settings
  data/
    letter-objects.json  A–Z emoji and label map
```

See [REQUIREMENTS.md](./REQUIREMENTS.md) for the full product spec, letter map rationale, and acceptance criteria.

## License

Private project — all rights reserved.
