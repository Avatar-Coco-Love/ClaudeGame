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
