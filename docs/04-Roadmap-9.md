# 04 — Roadmap, part 9: Debt (continued)

Continues the Debt list of `04-Roadmap-4.md` (7.8 KB at audit 324). Audits add here; fixes move to
`archive/2026-11-24-04-debt-done.md` word for word.

## Debt
- **Audit 339** (sweep in-session, D-232: S-104b…d1 `tutcard.js` incl. `tutorialMatrix`, `tutoffer.js`, their main.js
  wiring, `tutorial.cjs`; no bug). Audits 330 / 334's `drawTriad` cull fixed first (D-144, D-415); audits 330 / 334
  entries → done archive. Open: none new. Watch: lesson 6's Matrix re-scrolls to Surge on each re-render (a buy or tab
  tap) while still in Drift (by design, D-414; event-driven, never per frame); audit 330's: a live Triad holds `bossAwake` through its reset
  walk home (bounded).
- **Audit 344** (sweep in-session, D-232: S-105a `hallmark.js`, its main.js / mapview / leanview wiring, `seep.js`
  `woke`, `hallmark.cjs`). B-165 fixed (D-421). No debt carried twice. Open: none new. Watch: a seep whose flood is
  emptied by re-formed cells with every spring neighbour closed still reloads unwoken (no such path seen; S-105c's
  save record can carry `woke` if one appears).
- **Audit 349** (sweep in-session, D-232: S-105b `hallDim` in the five map-mark draws, S-105c `hall` in ending / ledger /
  leanui / ledgerui + save 44, S-105d1 `hallrun.mjs` + each gate tool's `tour` option). No bug. No debt carried twice
  (audits 339 / 344: none open). Open: none new. Watch: the gate tools' no-`tour` path is unchanged only by build 348's
  one-off md5 compare (S-105d2's gate runs the tour path, not this one); audit 344's seep watch stands.
- **Audit 354** (sweep in-session, D-232: S-106b1 `paintDenseMarks` + `densemark.cjs`, S-106a `textsweep.cjs` + coarse
  CSS, S-105d2 `hallVerdict` in `hallrun.mjs`). B-168 fixed (D-431). No debt carried twice (audits 344 / 349: none open).
  Open: none new. Watch: audit 349's gate-tool and audit 344's seep watches stand.
- **Audit 359** (sweep in-session, D-232: S-107a `anti.js` + `anti.cjs`, S-106b2 `oreping.js`). Q-079 fixed (D-437: the
  rim). No bug. No debt carried twice (audits 349 / 354: none open). Open: none new. Watch: a pin 2 cells out lasts one
  bore (1.2 s), S-107d's tuning; audit 349's gate-tool and 344's seep watches stand.

- ✅ **B-171** (Build 365): the Antipode's pin flickered while the core settled → fixed Build 366 (D-444, ANTI_HOLD).
- **Audit 364** (sweep in-session, D-232: S-107b…c2 `anti.js` mirror / pin / bore, `antiview.js`, its sounds, map /
  legend / Guide / ending wiring, the anti edits in `bossrun.mjs` / `surgebot.mjs`). B-170 fixed (D-442). No debt
  carried twice (audits 354 / 359: none open). Open: none new. Watch: audit 359's one-bore pin (S-107d tunes), 349's
  gate-tool and 344's seep watches stand.
- **Audit 369** (sweep in-session, D-232: S-107d gate `antibot.mjs` / `bossrun.mjs`, B-171 ANTI_HOLD, S-107e ore bore).
  No bug; the bot's copied bore set now imports `anti.js` `BORE` (D-447). No debt carried twice (audits 359 / 364: none
  open). Open: none new. Watch: an open Rift in the Antipode's rim counts bored cells as taken at close (feat needs all
  9); audit 359's one-bore pin (tuned in S-107d), 349's gate-tool and 344's seep watches stand.
- **Audit 374** (sweep in-session, D-232: S-108a / b + S-109a `worldcode.js`, `ledgerui.js`, `leanui.js`, `worldcode.cjs`).
  B-172 fixed (Copied timer). No debt carried twice (audits 364 / 369: none open). Open: none new. Watch: audit 369's
  Rift-in-rim, 349's gate-tool and 344's seep watches stand.
- **Audit 384** (sweep in-session, D-232: S-109b `ledgerui.js` Play again + copy, S-110a…c `worldlink.js` / `linkCode` /
  `prismwall.js`, S-111a `spirehint.js`, `gates.cjs` cache key). B-174 fixed (D-461); B-175 `pwa.cjs` warm-cache race fixed. No debt carried twice (audits 369 /
  374: none open). Open: none new. Watch: a tool reading a repo file by fs (not import) would escape the cache key (none today).
- **Session 378 (owner ask, D-455)** smoke time: gate cache built. Open: run browser files in 2–3 parallel workers
  once gates are cached (timing tests like `quality` / `drawcost` stay alone); swap fixed `waitForTimeout` for
  `waitForFunction` / in-page stepping file by file (touch, hudzone, worldcode first); fewer gate seeds in smoke with
  full seeds in Design / Audit (needs a design decision).
- ✅ **B-177 (Build 388)** Surge's ▲ wall line took 3 lines at 320 × 568 Large → fixed audit 389 (D-466, "Pink" dropped).
- **Audit 389** (sweep in-session, D-232: S-111a…S-112a `spirehint.js`, `prismwall.js`, `hint()` + HUD key, `hintwrap.cjs`).
  B-177 fixed. Debt carried twice (session 378's smoke time): slice 1 `hudzone.cjs` waits on state (49 → 36 s). Open: the
  rest of 378's list (parallel workers; `touch` / `worldcode` sleeps; fewer gate seeds needs a Design decision).
  Build 391: slice 2 ✅ `touch` / `worldcode` wait on state (`waits.cjs`, D-468; 75 → 50 s, 23 → 17 s). Open: one world
  per viewport loop (`setViewportSize`, `touch` makes 29), parallel workers, fewer gate seeds (Design).
- **Audit 394** (sweep in-session, D-232: S-113a refract, first session at 320 × 568, `textsweep` / `touch`). B-179
  fixed (D-471). Debt carried twice (378): slice 3 ✅ touch's toast loop one world (13 → 2.6 s). Open: other touch loops
  one world each, parallel workers, fewer gate seeds (Design); `pacerun` Drift 1 / 5 / 6 > 3 min (S-113c).
- **Audit 399** (sweep in-session: S-114a / b, #407's tests). B-180, B-181 fixed (D-477). 378's list: slice 4 ✅ touch's
  ores loop one world (36 → 30 s). Open: touch's title / Matrix-tab / sheet loops one world each, parallel workers, fewer gate
  seeds (Design); title sound on a real iPhone (B-181, owner's ear).
- **Audit 404** (sweep in-session: S-115a, S-117a, D-483, B-182). B-183, B-184, toasts moved (D-484). 378's list: slice 5 ✅ touch's title and
  HUD-row loops (48 → 37 s). Open: touch's text / Matrix-tab / sheet loops one world each, parallel workers, fewer gate seeds (Design); `beamnote.cjs`
  takes 60 s (fixed waits, one world a size); one new number in `config-2.js` reran every gate (smoke 2,877 s, 1,596 when last noted); a toast beside a boss's bar on 320 × 568 is still 44 px from the core.
- **Audit 409** (sweep in-session: S-117d, S-116a, S-118a1). B-185, B-186 fixed (D-490). 378's list: slice 6 ✅ `beamnote.cjs` waits on state (58 → 28 s). Open: touch's
  text / Matrix-tab / sheet loops one world each, parallel workers, fewer gate seeds (Design); audit 404's `config-2.js` rerun and 320 × 568 boss toast stand.
- **Audit 414** (sweep in-session: S-115b, S-117b, S-118a2). B-188 fixed (D-498). Debt two audits carried: the 320 × 568 boss toast ✅ (44 → 123 px), the `config-2.js` rerun ✅
  (keys read values), 378's list: slice 7 ✅ touch's last three loops (31 → 21 s). Open: parallel workers, fewer gate seeds (Design); B-187 with S-117c.
- **Design 417** (D-506): "fewer gate seeds" closed, no. Parallel browser workers are Audit 419's debt slice. `workrun`'s bank trip leaves the ring half unloaded (session 416): same audit.
- **Audit 419** (sweep in-session: S-116b, S-118b, S-113c): no bug in play. 378's list closed: browser files in two lanes ✅ (D-508), `workrun` ✅. Open: **B-190**, the pay
  gates' bots turn back half unloaded, so mining looks a third poorer than it is (archive, sessions 419–423; Design 422); B-187 with S-117c.
- **Design 422** (D-511): B-190 ✅. Looked at in Audit 424 (`04-Roadmap-12.md`, where the Debt list goes on): on the whole trip `biomefoe` Kiln Drift reads 0.834 (8 seeds: try 16) and `echobot`'s Drift share at level 2 39 % (≤ 35 %);
  `pacerun` on it: S-113a's one-seed check (seed 2) becomes a pooled one.
