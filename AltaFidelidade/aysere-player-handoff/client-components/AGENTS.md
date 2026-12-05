# AGENTS.md — CD Player components (React + Tailwind)

Machine-oriented reference. Precise contracts, invariants and do/don't rules for AI coding agents integrating or modifying these components. The human guide is `README.md`.

## 0. TL;DR

- 3 files, all default exports, no external deps beyond `react`:
  - `CDDisc.jsx`: presentational disc. Hooks: `useId`.
  - `CDCase.jsx`: slim jewel case wrapping `CDDisc`. Renders a `<button>`. Hooks: `useId`. Imports `./CDDisc`.
  - `MusicPlayer.jsx`: demo container. Hooks: `useState`, `useRef`, `useEffect`. Named export `DEMO_TRACKS`.
- Styling: Tailwind utility classes plus inline `style` for gradients, masks, SVG and `cqw` units. No `tailwind.config` changes needed.
- Requires: React ≥ 18, Tailwind ≥ 3.0 (JIT arbitrary values) or 4.x.
- Next.js App Router: prepend `"use client";` to all 3 files.

## 1. File map and dependency graph

```
MusicPlayer.jsx ──▶ CDCase.jsx ──▶ CDDisc.jsx
        └──────────────────────────▶ CDDisc.jsx
```

Keep the relative import `import CDDisc from "./CDDisc";` valid if you move files: move them together.

## 2. Props contracts (TypeScript-equivalent)

```ts
interface CDDiscProps {
  cover?: string;          // image URL; rendered via CSS background-image url("...")
  size?: number;           // px; if omitted the disc is width:100% of parent, aspect-square
  spinning?: boolean;      // default false; controls animation-play-state (pauses in place)
  speed?: number;          // default 3; seconds per revolution (animation-duration)
  serial?: string;         // default "CDR80 2611 0319 LF23"; laser-etched text on hub
  shadow?: boolean;        // default true; CSS filter drop-shadow on root
  spindle?: boolean;       // default false; renders player turntable + center hub (spins with disc)
  className?: string;
}

interface CDCaseProps {
  title: string;           // used in spine, sticker, aria-label
  artist: string;
  cover?: string;
  color?: string;          // default "#e3262b"; any CSS color; spine + sticker accents + selected bar
  selected?: boolean;      // default false; renders colored bar under case; sets aria-pressed
  playing?: boolean;       // default false; passed to CDDisc.spinning
  serial?: string;         // forwarded to CDDisc
  sticker?: boolean;       // default true; decorative label (aria-hidden)
  stickerSide?: "left" | "right"; // default "left"
  trackNumber?: number;    // default 1; sticker only
  duration?: string;       // e.g. "3:42"; sticker only, hidden if undefined
  year?: string | number;  // sticker only; falls back to "2026"
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  className?: string;      // applied to the root <button>
}

interface Track {          // shape consumed by MusicPlayer
  id: string | number;     // React key
  title: string;
  artist: string;
  cover: string;
  src: string;             // audio URL; "" → visual-only (play() is skipped)
  color?: string;
  duration?: string;
  trackNumber?: number;
  year?: string | number;
}
interface MusicPlayerProps { tracks?: Track[] } // default DEMO_TRACKS
```

Spread a `Track` straight into `CDCase` (`<CDCase {...track} />`): extra keys (`id`, `src`) are ignored.

## 3. Layout invariants (do not break)

1. **Sizing comes from the parent.** `CDCase` root is `w-full` with `aspect-ratio: 142 / 125` (real slim case mm). `CDDisc` without `size` is `w-full aspect-square`. Never set a fixed height on them; size the wrapper's width.
2. **`container-type: inline-size` on the `CDCase` root.** All inner dimensions (spine text, sticker, edge thickness, shadows) use `cqw`. Do not remove it, and do not convert those values to px/rem, or the case stops scaling.
3. **Proportions are physical** (constants at top of `CDCase.jsx`: `W`, `H`, `SPINE`, `DISC_H`, `DISC_W`, `DISC_LEFT`, `DISC_TOP`, `DISC_CX`). Tray SVG uses `viewBox="0 0 142 125"` in mm. Change constants, not scattered numbers.
4. **Disc radial geometry** (`CDDisc.jsx`, all `radial-gradient(circle closest-side, …)` so 100% = disc radius):
   - hole ≈ 12.5%, printable inner edge ≈ 34.6%, outer edge feather 98.9→100%.
   - SVG overlay `viewBox="0 0 100 100"`: center (50,50), radius 50.
5. **Layer order in `CDCase`** (bottom → top): shadows → tray (spine insert, tray SVG, latches) → disc → lid (tint, hinge, gloss, scratches, edge refraction, hinge knuckles) → sticker → selection bar. The hover slide-out relies on the disc being **under** lid and sticker.
6. **Layer order in `CDDisc`**: [turntable if `spindle`] → spinning group (polycarbonate, rainbow ring, printable area, SVG details) → static light layers (do not rotate: they simulate fixed lighting) → [center hub if `spindle`].

## 4. Anti-aliasing rule (important)

Rotated or animated circular elements must be clipped with **feathered gradient masks** (`HOLE_MASK`, `PRINT_MASK`, `RAINBOW_MASK`, `ROUND_MASK`), **not** `overflow-hidden` plus `border-radius`. Clipping with `overflow-hidden` produced jagged edges and was intentionally removed. `rounded-full` may remain on masked elements, but it must not be the only clip. Spinning layers carry `willChange: "transform"` and `backfaceVisibility: "hidden"`. Do not add `transform` to those inline styles: it would conflict with Tailwind's `animate-spin` keyframes.

## 5. Behavior details

- **Spin:** Tailwind `animate-spin` plus inline `animationDuration` / `animationTimingFunction: linear` / `animationPlayState`. Toggling `spinning` pauses at the current angle (intended).
- **Hover (CDCase):** the root has `group`; the disc wrapper does `group-hover:[transform:translateX(42%)_rotate(70deg)]` over 700 ms. The root gets `hover:z-20` so the protruding disc overlaps neighbours. Parent containers with `overflow-hidden` will clip the slide-out; warn the user or leave ~45% of case width free on the right.
- **Unique SVG ids:** `useId()` sanitized with `/[^a-zA-Z0-9]/g`. Any new `<defs>` id must be suffixed with `uid`.
- **Cover URL** is wrapped in double quotes inside `url("…")`. URLs containing `"` must be encoded.
- **MusicPlayer audio:** `audio.load()` on index change; `play()` errors are caught (autoplay policies). When `src` is falsy, the audio calls are skipped.

## 6. Accessibility

- `CDCase` renders `<button type="button" aria-pressed={selected} aria-label="{title} — {artist}">`. Do not nest it inside another button or link.
- The sticker is `aria-hidden="true"` (decorative). `CDDisc` has no role: when it is meaningful, wrap it as `<div role="img" aria-label="…">`; otherwise add `aria-hidden`.
- Reduced motion is **not** implemented. If required, pass `spinning={false}` when `prefers-reduced-motion: reduce`, and add `motion-reduce:transition-none motion-reduce:group-hover:[transform:none]` to the disc wrapper in `CDCase`.

## 7. Performance notes

- Each case uses `backdrop-filter`, multiple gradients and an SVG. Fine for dozens; for 100+ items use virtualization (`react-window` or similar) or pagination.
- Inline data-URI SVG noise textures (`GRAIN`, `SCRATCHES`, `PAPER_GRAIN`) are module-level constants: keep them outside components so they are not recreated on render.

## 8. Do / Don't

**Do**
- Size via parent width; keep `cqw` units; keep physical constants.
- Add new decorative layers inside the correct stack position (§3.5 / §3.6).
- Use gradient masks for any new round clipping on rotating layers.
- Keep components presentational; put state in the consumer (as `MusicPlayer` does).

**Don't**
- Don't set height or `aspect-*` on the components from outside.
- Don't replace masks with `overflow-hidden` (reintroduces aliasing).
- Don't make the static light layers in `CDDisc` rotate.
- Don't use copyrighted logos or real pharmacy or retail branding on the sticker. Its content is generic and parodic by design.
- Don't add runtime dependencies (no framer-motion, no styled-components) without asking the user.

## 9. Verification checklist (after changes)

1. Render `MusicPlayer` with ≥ 3 tracks; there must be no console errors.
2. Case at ~200 px and ~400 px width: spine text and sticker scale proportionally.
3. Hover a case: the disc slides right from under the lid and sticker, rotates, and its edges stay smooth at DPR 1.
4. Press play: the big disc and the selected case's disc spin; pause keeps the angle.
5. `spindle` on: dark turntable is visible through the clear hub, with 3 holes, 9 slots, 3 steel balls and a center pin, all spinning with the disc.
6. Two discs on the same page do not share SVG gradient ids (check that each `useId` suffix is distinct).
