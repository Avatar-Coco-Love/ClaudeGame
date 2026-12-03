# 09 — Implementation Log, part 36

Continues `09-Implementation-Log-35.md` (part 35 neared the 8 KB cap at session 265). Newest last.

## Session 266 — Owner ask (chat): M27 Store readiness planned, docs only (v1.20.207, D-322…D-327)
- Owner wants the game on Google Play, first: detailed feedback, opt-in telemetry (off, anonymous, deletable),
  Version History in Settings, and what else the store needs. Took Build 266's slot (D-235): S-94c moves to Build 267,
  the Design session to 268.
- Planned M27 (v1.22) as S-96a…g (`07-Build-Specs-37/38.md`), owner-only steps + Play form drafts in the new
  `11-Store-Release.md`. Decided: TWA via Bubblewrap on the live site (D-323), free / no ads / later cosmetic
  supporter purchase (D-324), feedback + telemetry rules (D-325), Version History reads the changelog (D-326),
  `/beta/` only once production opens (D-327). Superseded 01's out-of-scope line for those two items.
- Observed (read only): docs are not deployed (`pages.yml` copies index / src / icons only), so S-96a adds the
  changelog files to the site; the changelog has 37 archived parts; ≡ already means "save and go to the title", so
  Android back in play reuses it; Settings has 11 rows at 320×568 (D-256), so About is one row of buttons.
- Open for the owner: Q-067 (domain for asset links + package id), Q-068 (feedback / telemetry endpoint and account).
- No code change; smoke run for the docs checks.

## Session 267 — Build: S-94c `temperrun` gate, TEMPER_PAY cut; M26 ✅ (v1.21.208, D-328)
- New `tools/temperrun.mjs` (Kiln pad + Relay, mid build, Kiln mine route, seen veins within 30 cells), in smoke via
  `temper.cjs` + `gates.cjs` (~4 min on a spare core). Fails on the old pay (vein ÷ mine 15.6) and without the tool.
- Bot fixes found on the way: a Surge heal trip mid-cut left the bot aiming at the vein from the Nexus for 60 s (now a
  trip / death leaves the vein); picks from the Nexus after a respawn travelled 107 cells (now `DETOUR` 30); the pay sat
  on the floor past a 1.5 s wait (now it fetches it, ≤ 5 s).
- Observed: Drift's held worth while on veins is below the pay (Burrower bites at a parked core); Surge's above (Glitch
  drops). Surge ÷ Drift 0.83 at 64 seeds, near the band's edge: watch it if Surge or the Burrower changes.
- Q-068 (owner, chat): owner steps can wait; Sheets + Apps Script quotas may not scale, leaning now a Cloudflare Worker.

## Session 268 — Design: Q-066 legend, Q-064 closed, D-328's vein bites, S-94d spec, tester recruiting (v1.21.209, D-329…D-332)
- Play-test (Playwright, pinned New World, `allKinds()` + a 21st entry): 320×568 normal 5 lines (72 px free), Large 5
  (62 px); 360 / 375 normal 4, Large 5; a 22nd kind takes Large to 6 at 320. Screenshot read: the 5th line holds one
  entry and reads as part of the block. D-329: portrait ≤ 5 in both sizes; S-94d spec (`07-…-35`).
- Q-064 closed no (D-330): the Shoal owns the Undertow (as Q-060 / Q-061); 160 worlds grow to reach the Kiln.
- `temperrun` 8 seeds (noisy: Surge cleared 2 veins, 7 deaths): held gain / min on veins Drift 32.7, Surge 91.9; vein
  worth / min 91.9 / 43.8. Same split as D-328; reported, not gated (D-331). The 32-seed gate in smoke decides.
- Owner ask (chat): `11` steps 7–8, recruit ~15–20 testers before the 14-day closed test; a session guides it (D-332).
- S-96a spec: the About row and top line show `VERSION` (the spec said v1.22.x; M27 ✅ makes v1.22). Decisions part 51.

## Session 269 — Audit: `temperrun` verdict needs enough veins and a steady ratio, 09 archive (v1.21.210, D-333)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `temper.js`, `temperview.js`,
  `temperrun.mjs`. Measured clear: 288 veins (48 seeds) stay T.TEMPER after gel / seep stamping; no vein cell inside a
  Spire's Wake lanes or footprint (512 seeds, nearest 24 cells); the Burrower's DIG set skips T.TEMPER.
- Orchestrator's flake question: two 32-seed `temperrun` runs printed identical lines (deterministic). Thin, not flaky:
  Surge 12 veins / 3.4 vein-min; leave-one-seed-out 0.86–1.06 (band 0.8–1.25). The 8-seed FAIL was 2 Surge veins.
  D-333: no verdict under 10 veins a mode; the band also needs every leave-one-seed-out ratio in band.
- Audit 264's watch: new Game at 256 98 ms alone (101 under smoke load), under 110; carried once.
- 09 archive: sessions 259–263 → `archive/2026-12-03-09-sessions-259-263.md`. D-328…332 checked against code (pay 1⬟+8◆).
- Workflow review (D-138): too much: re-running 8-seed bot gates as evidence (noise); too little: a gate's own verdict
  refusing thin samples. Now in `temperrun` (D-333); other gates already set seed floors (huntstat, D-261).

## Session 270 — Build: S-94d Temper's map legend row (v1.21.211, D-329)
- `maplegend.js`: `GLYPH.temper` reuses `temperMark`; `LEGEND` gains Temper after Bolide (21 kinds).
- `mapview.cjs` fit: portrait ≤ 5 lines in both text sizes (D-329). Observed at 320×568 normal: exactly 5 lines,
  "Old edge" alone on the last; screenshot checked. 568×320 fits beside the map.
- `tempermap.cjs` (browser): a seen live vein lists "Temper", a paid one not; failed on the old `maplegend.js`
  (live []). Header note "no legend row yet" dropped. No save change, no new bugs.

## Session 271 — Build: S-96a Version History (v1.21.212, D-326, D-334)
- `history.js` (parseChangelog, panel, "New" by `settings.seenVersion`), `historyparts.js` (archive parts newest first,
  minor → milestone names), Settings About row, `#history` dialog; `pages.yml` copies `docs/05` + changelog archive.
- `history.cjs` (node + browser): failed on the old code (no About row). The service worker served a cached changelog
  when the route was aborted, so the offline check uses a context with service workers blocked (behaviour is right).
- Observed: Settings at 320×568 now scrolls (D-334); landscape 568×320 / 844×390 unchanged (2 columns). Shot checked.

## Session 272 — Design: Version history play-test, S-96b refined (v1.21.213, D-335)
- Played Settings → About → Version history at 320×568 touch (normal + Large text) and 568×320: opens in ~120 ms,
  22 entries, 5 New for seen 1.21.200, no overflow, ✕ 44 px, Esc keeps Settings open, "Older versions" +5. Shots seen.
- Found: the sheet is 3808 px (5071 Large) and ✕ scrolls away (not a bug: it works, but touch can only close via
  the 16 px backdrop edge); "v1.20 — M25 Bolide" heads Temper's slices. Both folded into S-96b (D-335).
- About row measured 254 px inside: Feedback / Privacy can't share the line, so S-96b makes About a button block.
- No open `feedback` issues (none can exist yet). No code change; S-96c…g unchanged.

## Session 273 — Build: S-96b Feedback (v1.21.214, D-336)
- `errlog.js` (imported first), `feedback.js` (pure: title / body / `issueUrl` ≤ 7000, `detailLines`, frame median),
  `feedbackui.js` (`#feedback` form, draft `lumencore.feedbackDraft`, Show, Open issue / Copy / Email when set).
  About is a wrapping button block; Guide ends with a Feedback card; `#history` / `#feedback` headers sticky (D-335).
- B-145: a `<textarea>` keystroke reached the game's keys (M muted, Space blocked); `input.js` now skips textareas
  like inputs. `feedback.cjs` (node + browser, 21 checks); removing the sticky rule fails 3 of them.
- Observed at 320×568 touch: About buttons 44 px inside the sheet; history scrolled 3426 px keeps ✕ on top; the form
  fits 320×300 with the keyboard up. Full smoke caught About's block pushing a Settings row below 568×320 /
  667×375: there the label hides, buttons share one cell (D-336). One shot checked (Bug picked: kinds wrap 3 + 2, Bug fields under the text).
