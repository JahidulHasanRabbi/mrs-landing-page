# Playable Game Landing Pages — Smash Egg, Lucky Spin, Penalty Kick

Settled plan contract (from /plan conversation, 02/07/2026). Sources: Figma `MRS-G6-Phase1Enhancements-` node 1333-520, client PPTX decks in repo root, WhatsApp chat + voice note, mrs-g6 codebase.

> **MOVED (03/07/2026):** per client requirement, the three games were extracted to
> standalone single-page repos — `smeshegg-landing-page`, `peneanlty_kick`,
> `lucky_spin_landing-page` (each serves its game directly at `/`) — and removed
> from this repo. The spec below remains the source of truth for the game flows.

## Feature spec

Three free-to-play, no-login "playable landing page" funnels. Each loads straight into a mini-game, gives the visitor scripted free plays, ends in a guaranteed jackpot popup whose CTAs push to a station's register page (Claim/Join) and APK download (Download). All static, client-side only — no backend. Mobile-portrait design (Figma), clamped-width presentation on desktop like mrs-g6 (475px).

### Routes (this repo, per user decision)

- `/smash-egg` — station LV918 (will later be served at sqooltube.com)
- `/penalty-kick` — station Kgame99
- `/lucky-spin` — station Ubetclub

Not added to sitemap.js (ad-funnel pages, will move to their own domains).

### Smash Egg (deck fully specifies; Figma matches; deterministic, "not random")

1. Splash: dark red bg `#3d0a0a`-ish, Smash Egg logo, animated progress bar.
2. Welcome popup: "🎁 WELCOME!" / "YOU HAVE RECEIVED 30 Free Tokens" / [Start Playing].
3. Game screen: HUD pills "Free Token Balance: {n}" + "10 Tokens / round"; green egg on nest over warm sunburst bg; single wide yellow [Click to Smash] button.
4. Smash animation: egg shakes/cracks (frame swap: intact → cracked-open + burst/rays flash), balance 30→20.
5. Popup "CONGRATULATIONS / YOU HAVE RECEIVED RM0.01 / Remaining Tokens: 20" / [Continue] (deck labels the button Continue; Figma renders "Start Playing" — use **Continue**, per the later amendment slides).
6. Repeat: play 2 → RM0.01, remaining 10. Play 3 (10→0) → jackpot popup: "🎉 CONGRATULATIONS / JACKPOT UNLOCKED / You've unlocked RM 8,888 / Your reward is ready!" + [Claim Now!!] + [Download Now ⬇]. Terminal — not dismissable.
- Claim Now → `https://lv918.com/RFA36581672`
- Download Now → `https://lv918app.tianxiadiyiapps.com/` (click must be tracked)

### Penalty Kick (deck flow + Figma visuals)

1. Loading screen: dark stadium, "PENALTY KICK" header, ball-in-circle loader, "INITIALIZING ARENA {n}%" progress bar, "Connecting to Global Leaderboards…" (theatrical).
2. Game: stadium bg, goalpost, keeper, ball on penalty spot; HUD pills TOKENS 20.00 / TOKEN PER SHOT 10.00; neon "SWIPE TO KICK" prompt.
3. Swipe up → ball flies (direction from swipe), keeper dives the wrong way, **always GOAL** (deck: "1 shot with 100% prize get"). "GOAL!" celebration text. Audio: kick + goal-cheer (assets from mrs-g6).
4. Congrats popup: "CONGRATULATIONS!" / "YOU HAVE WON RM 500,000" (gold art) / "Your Rewards are Ready" + [Claim Now!].
- Claim Now → `https://kgame99.com/register/SMSRegister`
- Download Now: **no URL provided by client** → config slot `downloadUrl: null`, button hidden when null (deck says 1 option only; Figma shows 2 — resolved: render when URL configured). DECISION RECORDED.

### Lucky Spin (two-spin flow CONFIRMED by client — Aidan, 03/07/2026, supersedes the earlier "Figma wins" call)

1. Loading: emerald damask bg, "Lucky Spin" gold serif title, SPIN NOW medallion, "Loading…." plaque.
2. Game: "Balance: 20 token" top-right (2 spins × 10/spin, per deck comment slide); ornate gold-framed 3×3 grid composited from individual Figma dev-node assets; footnote under the board: "*Stand a chance to win a Samsung A55 phone upon register".
3. Spin 1: one eased rotation drives the medallion AND the tile highlight together; lands on the top-right gold "?" mystery tile → popup "Congratulations! / YOU HAVE WON / RM 50 Free Credit" + [Spin Again]. Balance 20→10.
4. Spin 2: lands on the top-middle phone tile → terminal popup "Congratulations!! / YOU HAVE WON / Samsung A55*" (phone art) + "Your Rewards are Ready" + [Join Now!!] + footnote. Balance 10→0.
- Join Now → `https://ubetclub.com/register/SMSRegister`
- Download Now: **no URL provided** → `downloadUrl: null`, hidden until client supplies. DECISION RECORDED.

### Tracking (user decision #3: "best option, follow client expectation")

Client expectation: "trackable how many people press this Download Now Button"; funnel reference URLs carry `pixel=<meta-pixel-id>` + fbclid. Implement `useMetaPixel()`:
- On mount, read `pixel` query param; if present, inject the standard Meta Pixel snippet, fire `PageView`.
- Expose `track(eventName, data)` → `fbq('trackCustom', name, data)`; no-op when no pixel.
- Events: `GamePlay` (per play), `ClaimNowClick`, `DownloadNowClick` — each with `{ game }`.

## Architecture (user decision #4: this repo; senior-React structure; DRY; match mrs-g6 patterns)

Content/presentation split (repo convention): all copy, prize scripts, CTA URLs in per-game `*Data.js`.

```
app/
  smash-egg/page.js            # metadata + renders SmashEggGame (route shell only)
  penalty-kick/page.js
  lucky-spin/page.js
  components/games/
    shared/
      GameShell.jsx            # 100dvh stage, clamped max-w-[475px] center on desktop, per-game theme via props/CSS vars
      LoadingScreen.jsx        # fake-progress splash; props: {logo, title, bar, duration, onDone, children}
      GameDialog.jsx           # Framer Motion popup overlay (welcome/reward/jackpot); non-dismissable variant
      HudPill.jsx              # token balance / cost pills
      CtaButtons.jsx           # Claim/Join + optional Download; fires track(); nofollow noopener
      useMetaPixel.js          # pixel bootstrap + track()
    smash-egg/
      SmashEggGame.jsx         # phase machine: loading → welcome → idle → smashing → reveal ×3 → jackpot
      smashEggData.js
    penalty-kick/
      PenaltyKickGame.jsx      # loading → ready (swipe) → kicking → goal → jackpot
      useSwipeGesture.js       # ported from mrs-g6 (trimmed)
      Keeper.jsx               # sprite flipbook, ported from mrs-g6 (trimmed)
      penaltyKickData.js
    lucky-spin/
      LuckySpinGame.jsx        # loading → idle → spinning → jackpot
      SpinGrid.jsx             # 3×3 grid + highlight-cycle spin (adapted from mrs-g6 LuckySpinGrid)
      luckySpinData.js
public/assets/games/
  smash-egg/…   penalty-kick/…   lucky-spin/…
```

Rules: JS/JSX only (no TS); Tailwind v4 utility classes; Framer Motion via shared `MotionConfig` (respect reduced motion for ambient/looping animation, but game-triggered animations may run); reuse module-level variants pattern from `LandingPage.jsx`; `"use client"` on game components; `next/image` for art. Games do NOT touch existing landing/download/legal code.

## Assets (staged by tech-lead in scratchpad; coders convert → webp where >200KB, keep alpha)

- Smash Egg: `scratchpad/figma-assets/smash-egg/raw-*.png` (green eggs intact/cracked/split ± nest, sunburst flash raw-02, logo raw-15 512², jackpot gold art raw-17 + RM500k variant raw-19), `scratchpad/figma-assets/bganim/raw-1.png` (768×1376 game bg), `raw-4.png` (sunburst overlay). Green egg set only (ignore gold/yellow variants).
- Penalty Kick: copy from `D:\Things I Need\IDX Projects\Kreatech\mrs-g6\public\assets\penalty-kick\` → bg/stadium.webp, goalpost.webp, ball/, keeper/ (jump-left-1..4, jump-right-1..4, no-move, save-center), audio/ (kick, goal-cheer, whistle, ui-tap).
- Lucky Spin: slice from `scratchpad/lucky-native.png` (4 screens @ ~349px width: damask bg pattern, ornate frame, gold ? tile, green gem prize tiles, SPIN NOW medallion, loading plaque) — best available (Figma section nodes unreachable); upscale ≤2× Lanczos where needed. RM500k popup art = high-res raw-19/raw-17 from smash-egg set. KNOWN LIMITATION: tile art ~1.2× density; flag in PR for designer exports.

## Acceptance criteria

- [ ] `/smash-egg`: full scripted flow exactly as spec'd (30→20→10→0, RM0.01 ×2, RM8,888 jackpot, correct copy), CTAs hit LV918 URLs, matches Figma frames visually.
- [ ] `/penalty-kick`: loading → swipe-to-kick → always goal → RM500,000 popup, Claim → Kgame99; keeper dive + audio work; matches Figma.
- [ ] `/lucky-spin`: loading → spin → RM500,000 popup, Join → Ubetclub; spin animation smooth; matches Figma.
- [ ] Meta Pixel: with `?pixel=123` events fire (PageView, GamePlay, ClaimNowClick, DownloadNowClick); without param, no script injected, no console errors.
- [ ] All games responsive: portrait phone native; desktop = clamped 475px stage, themed page bg; no horizontal scroll.
- [ ] `npm run lint` and `npm run build` pass; existing routes untouched (`git diff` limited to new files + none of the existing app code).
- [ ] No login, no API calls, no backend deps.

## Blockers & feature-splits (for client, not build-blocking)

- Download Now URLs missing for Penalty Kick (Kgame99) & Lucky Spin (Ubetclub) — buttons auto-appear once URLs are set in `*Data.js`.
- Lucky Spin art density limitation (above).
- Domain mapping (sqooltube.com etc.) is a hosting concern, out of repo scope.

## Verification

No test suite in this repo (per CLAUDE.md): verify via `npm run lint`, `npm run build`, and dev-server visual inspection against Figma crops (`scratchpad/crop-egg-1/2.png`, `crop-penalty.png`, `lucky-native.png`).
