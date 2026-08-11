# CLAUDE.md

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

## Project-specific notes

- This is the public marketing landing page for **KingGroup44**, a Next.js 16 (App Router) app extracted from the main `mrs-g6` portal so the desktop landing page ships independently.
- Public marketing route (`/`) plus three no-login playable routes (`/smash-egg`, `/penalty-kick`, and `/lucky-spin`); no backend or data fetching — all content is static.

## Commands

- `npm run dev` — dev server at http://localhost:3000
- `npm run build` — production build
- `npm start` — serve the production build
- `npm run lint` — ESLint (`next/core-web-vitals`)

There is no test suite. Verify changes by running `npm run dev` and inspecting the page.

## Stack & conventions

- **Next.js 16 App Router · React 19 · Tailwind v4 (PostCSS plugin) · Framer Motion · `react-icons`.**
- **JS/JSX, not TS.** `tsconfig.json` has `allowJs` and `strict: false`; components are `.jsx`/`.js`. Don't introduce strict typing.
- Path alias `@/*` → repo root.
- Tailwind v4 is imported via `@import "tailwindcss"` in `app/globals.css` (no `tailwind.config.js`). Custom global CSS goes there — e.g. the `.scrollbar-hide` utility and the `@layer base` rule that restores `cursor: pointer` (Tailwind v4 preflight drops it).
- Fonts (Inter, JetBrains Mono, Sora) are loaded in `app/layout.js` as CSS variables and applied in code via ``font-[family-name:var(--font-sora)]`` (see the `mono`/`sora` consts in `LandingPage.jsx`).

## Architecture

The marketing page lives in **`app/components/landing/LandingPage.jsx`** — one client file (`"use client"`) holding every marketing section as an internal component. `app/page.js` adds the website schema and renders it. The playable experiences live under **`app/components/games/`**, with thin route shells in `app/smash-egg`, `app/penalty-kick`, and `app/lucky-spin`; shared game primitives stay in `app/components/games/shared`.

**Content vs. presentation is strictly split.** All copy, links, and list data (`VIP_TIERS`, `GAMES`, `PARTNERS`, `FOOTER_LINKS`, `TELEGRAM_URL`, `BG_DOTS`) live in **`app/components/landing/landingData.js`**. Change text/links there, not in the JSX.

### Key patterns to preserve

- **Animation system.** Reusable Framer Motion variants are defined as module-level consts at the top of `LandingPage.jsx` (`fadeUp`, `heroTitle`, `popIn`, `stagger`, `ctaShake`, the `EASE` curve, `inView` viewport config). Reuse these rather than inlining ad-hoc transitions. The whole tree is wrapped in `<MotionConfig>` so `prefers-reduced-motion` is honored automatically — looping/attention animations (Ticker, Shine, ctaShake) must stay inside it.
- **Infinite game carousel.** `GamesSection` renders three back-to-back copies of `GAMES` (`GAMES_LOOP`) and keeps the active index in the middle copy, snapping back with transitions disabled when it drifts to an outer copy — this makes the loop seamless. Use `useIsoLayoutEffect` (the SSR-safe `useLayoutEffect` shim defined in the file) for recentering so the snap happens before paint.
- **Icons via CSS mask.** Iconify SVGs in `public/assets/landing/icons/` are rendered through `MaskIcon`, which applies them as a CSS `mask` so they inherit the parent's text color. To add an icon: download the original SVG from the Iconify CDN (filename = slug with `:` → `-`) into that folder — **never** hand-roll inline SVG approximations.
- **Layout.** Full-bleed desktop design, max content width 1440px, responsive down to mobile. Several sections render distinct mobile vs. desktop variants (e.g. `VipTierBar`'s auto-sliding marquee on mobile vs. evenly-spaced row on desktop).

## Assets

`public/assets/landing/` holds the logo, badge/game/partner PNGs, and the masked Iconify SVG icons under `icons/`.
