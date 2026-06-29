# Baby Typing — Requirements Document

> **Status:** Draft v0.1  
> **Inspired by:** [tinyfingers.net](https://tinyfingers.net)  
> **Goal:** A fullscreen, toddler-safe keyboard/touch experience where every letter reveals a familiar object to support early letter–sound–object learning.

---

## 1. Overview

Build a web app hosted online for a toddler to smash the keyboard, tap the screen, or click freely without breaking anything important. Unlike TinyFingers’ “chaos letters” mode, **each letter key shows a learning object** (emoji for v1) so repeated play reinforces “A is for Apple,” “B is for Ball,” and so on.

Parents get a hidden panel to adjust settings without the child accidentally exiting or changing themes.

---

## 2. Users & Goals

| User | Goal |
|------|------|
| **Toddler (primary)** | Immediate visual + audio feedback; fun, low-friction play; no reading required |
| **Parent (secondary)** | Safe fullscreen play; easy start; hidden settings; optional learning focus (which letters, rotation speed) |

**Success looks like:** Child presses `A`, sees a large **A** with 🍎 below it (or ✈️ on next press), hears a short label (“Apple!”), the pair fades away like TinyFingers letters; parent can enter fullscreen in one click and recover control via parent panel.

---

## 3. Scope

### 3.1 In scope (v1)

- Landing page with single CTA: **Start smashing**
- Fullscreen play canvas (keyboard + touch + mouse)
- **Letter + emoji stack:** uppercase letter on top, learning object (native emoji) below — **default and recommended layout**
- **Rotation:** multiple objects per letter; cycle on each press of that letter
- **Multiple background themes** (e.g. starry night, ocean, farm, space); parent switches theme in parent panel (not child-accessible)
- Session counter: keys smashed
- Objects appear at random positions/sizes; fade out over time (TinyFingers-style)
- Optional short spoken label per object (browser TTS acceptable for v1)
- **Parent panel** (hidden): hold top-left ~2s *or* type `parent`
- Prevent accidental navigation (fullscreen, suppress browser shortcuts where reasonable)
- Works offline after first load (PWA-friendly)

### 3.2 Out of scope (v1)

- Accounts, analytics backend, “kids online now” counters
- Custom uploaded images (emoji only for now)
- Multiple languages (English labels only initially)
- Mobile app store builds
- Video/guides/about pages

### 3.3 Future (post-v1)

- Phonics audio recordings (parent or professional)
- Additional themes beyond the v1 set
- “Letter hunt” mode (highlight one letter at a time)
- Progress / parent dashboard (letters explored today)
- Configurable letter sets (e.g. only A–F for younger toddlers)

---

## 4. Functional Requirements

### 4.1 Landing page

| ID | Requirement |
|----|-------------|
| LP-1 | Show app name, one-line description, and primary CTA |
| LP-2 | CTA enters play mode (preferably request fullscreen) |
| LP-3 | Minimal chrome; no external links toddlers can reach easily |
| LP-4 | Show parent-panel hint in footer (small, for adults) |

### 4.2 Play mode — input

| ID | Requirement |
|----|-------------|
| IN-1 | **Keyboard:** `a`–`z` and `A`–`Z` behave identically |
| IN-2 | **Touch / mouse:** tap or click spawns a random letter’s object (or a configurable “surprise” set) |
| IN-3 | Ignore modifier keys, function keys, and combos that exit the app when possible |
| IN-4 | Debounce rapid repeats slightly so one key hold doesn’t flood the screen |

### 4.3 Play mode — letter objects (core feature)

| ID | Requirement |
|----|-------------|
| LO-1 | On letter key, look up object list for that letter (case-insensitive) |
| LO-2 | **Rotate:** each press of the same letter shows the **next** object in that letter’s list, then wraps |
| LO-3 | Each spawn is a **vertical stack:** uppercase letter on top, emoji directly below (e.g. **A** over 🍎), treated as one unit |
| LO-4 | Stack appears large at a random position within safe margins; letter and emoji scale together |
| LO-5 | **Default:** letter + emoji always shown together; parent panel may toggle to **emoji-only** (letter hidden) |
| LO-6 | Optional: speak object name via TTS — **parent toggle**, default ON |
| LO-7 | Stacks fade out after N seconds; limit max stacks on screen |
| LO-8 | Non-letter keys: no-op or gentle “boing” (no error UI) |

### 4.4 Play mode — UI chrome

| ID | Requirement |
|----|-------------|
| UI-1 | Keys smashed counter (session only) |
| UI-2 | Subtle status / mode label (optional, low visual noise) |
| UI-3 | No ads, no cookies banner blocking play |

### 4.5 Parent panel

| ID | Requirement |
|----|-------------|
| PP-1 | Open via: hold top-left corner 2s **or** type `parent` |
| PP-2 | Close with explicit “Back to play” or Escape (parent-only flow) |
| PP-3 | Settings (v1 minimum): exit fullscreen, toggle sound/TTS, toggle letter visibility (default: letter + emoji), choose background theme, reset session counter |
| PP-4 | Settings changes apply immediately |
| PP-5 | Panel must not be discoverable by random key mashing |

### 4.6 Safety & robustness

| ID | Requirement |
|----|-------------|
| SA-1 | `beforeunload` / accidental back: warn or block where appropriate |
| SA-2 | Capture keyboard focus on play canvas so keys register reliably |
| SA-3 | No localStorage of PII; optional prefs only |
| SA-4 | Graceful degradation if TTS unavailable |

---

## 5. Non-functional Requirements

| ID | Requirement |
|----|-------------|
| NF-1 | First interactive paint &lt; 2s on a typical laptop |
| NF-2 | 60fps-friendly animations; avoid jank with many objects |
| NF-3 | Works in latest Chrome, Firefox, Safari (desktop + tablet) |
| NF-4 | Usable at 1080p and tablet landscape |
| NF-5 | Deployed online and accessible via a public website URL (static hosting OK) |

---

## 6. Letter → Learning Object Map (v1 — native emoji)

Each letter maps to an **ordered list**. On each keypress, show the next emoji in the list (round-robin). Labels are the spoken/display name for TTS.

### Design notes

- Prefer concrete nouns toddlers know from books and daily life
- Avoid scary, violent, or abstract symbols
- Where emoji choice is weak (e.g. **X**, **Q**), use the best available native emoji or a clear stand-in
- Lists can be edited in config without code changes (future)

### Map

| Letter | Objects (emoji → label) | Notes |
|--------|-------------------------|-------|
| **A** | 🍎 Apple · ✈️ Aeroplane · 🐜 Ant | Classic “A is for…” starters |
| **B** | ⚽ Ball · 🍌 Banana · 🐻 Bear · 🐝 Bee · 🚌 Bus | |
| **C** | 🐱 Cat · 🚗 Car · 🎂 Cake · 🐮 Cow | |
| **D** | 🐕 Dog · 🦆 Duck · 🐬 Dolphin · 🦕 Dinosaur | |
| **E** | 🐘 Elephant · 🥚 Egg · 🦅 Eagle | |
| **F** | 🐟 Fish · 🐸 Frog · 🌸 Flower · 🔥 Fire | “Fire” as in campfire / warmth context |
| **G** | 🍇 Grapes · 🦒 Giraffe · 🐐 Goat | |
| **H** | 🏠 House · 🐴 Horse · 🎩 Hat | |
| **I** | 🍦 Ice cream · 🧊 Ice · 🦔 Hedgehog | “I” sound via Ice cream / Ice |
| **J** | 🧃 Juice · 🪼 Jellyfish · 🎃 Jack-o’-lantern | |
| **K** | 🪁 Kite · 🦘 Kangaroo · 👑 Crown | Crown → “King” for K sound |
| **L** | 🦁 Lion · 🍋 Lemon · 🍃 Leaf | |
| **M** | 🐵 Monkey · 🌙 Moon · 🐭 Mouse · 🍄 Mushroom | |
| **N** | 🪺 Nest · 👃 Nose · 🌃 Night | |
| **O** | 🍊 Orange · 🐙 Octopus · 🦉 Owl | |
| **P** | 🐷 Pig · 🐧 Penguin · 🍕 Pizza · ✏️ Pencil | |
| **Q** | 👸 Queen · 🦆 Duck | Queen primary; duck as “quack” association |
| **R** | 🐰 Rabbit · 🌈 Rainbow · 🚀 Rocket · 🤖 Robot | |
| **S** | ⭐ Star · 🐍 Snake · ☀️ Sun · 🐑 Sheep | |
| **T** | 🐯 Tiger · 🚂 Train · 🌳 Tree · 🐢 Turtle | |
| **U** | ☂️ Umbrella · 🦄 Unicorn | |
| **V** | 🚐 Van · 🎻 Violin · 🌋 Volcano | |
| **W** | 🐋 Whale · 🍉 Watermelon · 💧 Water · 🐺 Wolf | |
| **X** | 🩻 X-ray · ❌ X (letter) · 🎄 Xmas tree | Weak letter; X-ray + “X marks the spot” |
| **Y** | 🪀 Yo-yo · 🛥️ Yacht · 🟡 Yellow | Yellow circle as color teaching |
| **Z** | 🦓 Zebra · ⚡ Zap · 🐯 Tiger | “Zap” for energy / lightning |

### Machine-readable config (reference)

```json
{
  "a": [
    { "emoji": "🍎", "label": "Apple" },
    { "emoji": "✈️", "label": "Aeroplane" },
    { "emoji": "🐜", "label": "Ant" }
  ],
  "b": [
    { "emoji": "⚽", "label": "Ball" },
    { "emoji": "🍌", "label": "Banana" },
    { "emoji": "🐻", "label": "Bear" },
    { "emoji": "🐝", "label": "Bee" },
    { "emoji": "🚌", "label": "Bus" }
  ]
}
```

*(Full JSON for A–Z to live in `src/data/letter-objects.json` or equivalent when implementation starts.)*

### Display layout (default)

Each keypress spawns one stack at a random on-screen position:

```
    A          ← uppercase letter (large, bold)
   🍎          ← emoji directly below
```

Letter and emoji fade, move, and scale as a single unit. Parent can switch to emoji-only; letter-first layout remains the default.

### Rotation behavior (example)

```
Press A →  A / 🍎 Apple      (index 0)
Press A →  A / ✈️ Aeroplane  (index 1)
Press A →  A / 🐜 Ant        (index 2)
Press A →  A / 🍎 Apple      (wrap to index 0)
Press B →  B / ⚽ Ball       (B’s index independent of A)
```

Per-letter rotation index persists for the session; resetting the session (parent panel) resets all indices.

---

## 7. Visual & interaction reference (TinyFingers)

Derived from reference screenshots:

- **Background:** dark navy, soft star/bokeh particles
- **Objects:** letter + emoji stacks, large, semi-transparent, random placement, slow fade
- **Header:** minimal pills — counter, optional mode badge
- **Landing:** centered card, bold CTA, feature pills, parent hint in footer
- **Tone:** playful, calm, not overstimulating (parent-configurable later)

---

## 8. Open questions (for tech / design pass)

1. **Touch/mouse behavior:** random letter vs. on-screen A–Z keyboard for tablets?
2. **Audio:** TTS only vs. pre-recorded MP3 per object?
3. **Name:** working title “Baby Typing” — pick a child-facing brand later?

**Resolved:** Default display is **letter on top, emoji below**; emoji-only is an optional parent setting. v1 includes **multiple background themes** switched from the parent panel. **Deploy** as a public website (static hosting).

---

## 9. Acceptance criteria (v1 done)

- [ ] Parent opens site, clicks Start, enters fullscreen play
- [ ] Pressing `a` and `A` both show **A** with 🍎 below (first in rotation), then A with ✈️, then A with 🐜
- [ ] All 26 letters have at least one object; multi-object letters rotate correctly
- [ ] Objects fade; counter increments; screen stays performant after 50+ keypresses
- [ ] Parent panel opens via hold or typing `parent`; can exit fullscreen and mute sound
- [ ] Works with keyboard disconnected (touch/mouse only) on tablet
- [ ] No network required after initial load

---

## 10. Next step

Review and adjust the letter map and scope, then choose stack (likely **static HTML/CSS/JS** or **Vite + vanilla/React**) in a separate technical design note.
