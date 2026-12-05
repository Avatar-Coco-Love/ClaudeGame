# 04 — Roadmap, part 7: M25 on

Continues `04-Roadmap-6.md` (M20–M24; part 6 neared the 8 KB cap at Design 247). One milestone closes its loop before
the next starts (D-181): M25 starts now (S-91c closed M24, Build 248). Debt lives in `04-Roadmap-4.md`.

## Owner ask, ahead of M25 — Grow an older world (D-302, `07-Build-Specs-34.md`; patch versions, no milestone)
- ✅ **S-93a** grow (Build 251, v1.19.192, D-304): title "Grow this world" on a 160 save; `World` frame (160 inside 256 at +48), inner sites from the
  160 world, outer vaults off the old square, `growSave` shifts every coordinate, format + 1, `grow.cjs` gate.
- ✅ **S-93b** the edge reads (Build 253, v1.19.194, D-306): a toast on the grow (unsaved), the old edge dashed on the big
  map + legend row "Old edge", Guide Menu line, perf `grown` (1.00× `far`). Next S-92a places bolides with `framed()`.
- Cut (D-302): carrying upgrades into a fresh world, knowledge-only carry, an automatic grow, Shoal corners (Q-063, closed no by D-305).

## M25 — The Bolide: a heavy crystal you tow home through tunnels wide enough (D-300, `07-Build-Specs-33.md`) → v1.20
- ✅ **S-92a** (Build 255, v1.19.196, D-308): sites (2 Veil, 2 Deep, sealed 3×3 pockets, `framed()`), a 0.7-cell body
  (needs 2-wide roads), latch on touch, line 1.5 / taut 3 cells, thrust × 0.8, bank once, save (format 37, `bolideSkip`).
- ✅ **S-92b** (Build 256, v1.19.197, D-310): hexagon + line (brighter taut), seen once carved, map mark + legend row
  "Bolide" (20 kinds), Guide row, hum / knock / chime, toast; `bolidemap.cjs`.
- ✅ **S-92c** (Build 258, v1.20.199, D-313): `bolidrun` gate PASS (bolide ÷ mine 1.27 / 1.08, Surge ÷ Drift 0.955,
  32 seeds); `BOLIDE_PAY` 30 + 6 / 40 + 12 → 6 + 1 / 9 + 2. **M25 ✅.**
- Cut (D-300): a drop key (Q-062), 1-wide towing, the Echo towing, creatures that chase or block it, Shoal / Kiln
  bolides, a bolide as a world cell, mirror cells.

## Owner ask, ahead of S-94b2 — choose what B places (D-317, `07-Build-Specs-36.md`; patch version, no milestone)
- **S-95** ✅ (v1.20.204, D-319) place picker: a "Place this next" toggle on carried Craft rows, the other carried glyphs under the place
  button, the Relay row names the 24-cell rule, Beacon / Relay Guide cards (`placepick.cjs`).
- Cut (D-317): a cycle key, long-press cycling, auto-picking the Relay, a radial menu.

## M26 ✅ — Temper: Kiln veins the beam cuts only while the core runs hot (D-312, `07-Build-Specs-35.md`) → v1.21
- **S-94a** ✅ (v1.20.201, D-315) veins: 6 a 256 world in the Kiln (4–6 `T.TEMPER` cells), damage only at heat ≥ 0.5, last cell pays
  24 ⬟ + 20 ◆ once, save (`tempers`, `temperSkip`), grown worlds get them outside the old square.
- **S-94b1** ✅ (v1.20.202, D-316) in-play reads: cross-hatch, lit while hot and near (pulse), the arc's key ticks, dull spark.
- **S-94b2** ✅ (v1.20.206, D-321) map glyph (legend row waits on Q-066, Design 267), Guide card, sound (dull tick cold, ring as the key turns, chime at the pay), the warm-up hint (D-318).
- **S-94c** ✅ (v1.21.208, D-328) `temperrun` gate in smoke; pay cut to 1 ⬟ + 8 ◆ (vein ÷ Kiln mine 1.22 / 1.07, Surge ÷ Drift 0.91).
- **S-94d** ✅ (v1.21.211) the legend row "Temper" (Design 268, D-329: portrait ≤ 5 lines in both text sizes; closes Q-066). Patch, after M26 ✅.
- Cut (D-312, D-330): renewable Calx (Q-028 holds), a Shoal twin (Q-064 closed no), temper on 160 worlds, heat that hurts,
  a timer on the vein (the heat is the clock), a crafted heater.

## M27 — Store readiness: feedback, opt-in telemetry, Version History, the Play app (owner ask, D-322, `07-Build-Specs-37/38.md`) → next minor (D-357)
Starts after S-94d (Design 268 settled Q-066, D-329). D-355 (owner): gameplay (M28) goes on while e / f / g2 wait. Owner steps: `11`.
- ✅ **S-96a** (v1.21.212) Version History: Settings About row, `#history` reads `docs/05` + archived parts (D-326), "New" since last seen.
- ✅ **S-96b** (v1.21.214) Feedback (`feedback.js` / `feedbackui.js` / `errlog.js`, D-336): GitHub issue / Copy, details
  shown before send; D-335's sticky header, About button block, "· M26 Temper done" headings.
- ✅ **S-96c** (v1.21.216) `privacy.html`, About → Privacy, Delete all game data (D-338).
- ✅ **S-96c2** (v1.21.217) Android back (`back.js`, one layer stack with Esc; `back.cjs`), split from S-96c (D-338, D-339).
- ✅ **S-96d** (v1.21.219) store package files: manifest fields, `android/twa-manifest.json`, manual `android.yml` (D-342).
- **S-96e** opt-in telemetry + Delete my data; feedback "Send" via the endpoint. **Waits on Q-068.**
- **S-96f** TWA build + `assetlinks.json` at the domain root. **Waits on Q-067** and the owner's Play account.
- **S-96g1** listing: screenshots (2 also in the manifest), 1024×500 feature graphic, `store/listing.md` (D-341).
- **S-96g2** `/beta/` channel when production nears (D-327). Order (D-341): d → Audit 279 (B-147) → g1 → e / f / g2.
- Later (not M27): the cosmetic supporter purchase (D-324, Digital Goods API); a yearly wrapper rebuild for Play's
  target-API rule (watch). Cut (D-322…325): Capacitor, ads, a paid app, analytics SDKs, a first-run consent prompt.

## Owner ask — HUD buttons out from under the map (D-346, `07-Build-Specs-39.md`; patch versions, no milestone)
Built before the blocked M27 slices (e / f / g2 wait on owner answers). Order: a → b → c.
- ✅ **S-97a** (v1.21.224) portrait touch: ♪ ≡ stacked left of the map, actions one column under it (two columns where short).
- ✅ **S-97b** (v1.21.226) landscape touch + tablets ≤ 640 tall: rows ✦ ◎ ⟂ / ❖ ◇ left of ♪ ≡ (D-349, B-150).
- ✅ **S-97c** (v1.21.227) desktop: ♪ over ≡ left of the map, named column under it, rows ⟂ / ◎ ✦ / ◇ ❖ below 840 tall (D-350).
  The owner ask is done.
- ✅ Follow-up (v1.21.231, D-354): portrait 341–400 px ♪ ≡ back beside the map at the top (bank in two columns).

## Patch slices while M27 waits (D-351, `07-Build-Specs-40.md`; no milestone)
Design 287's HUD play-test passed; these fix what it and earlier notes found. Order: a → b → c.
- ✅ **S-98a** (v1.21.229) Keys rebinding on a touch device once a hardware key is pressed (D-352, closes Q-023).
- ✅ **S-98b** (v1.21.232) Version history: "Older versions" loads ≥ 20 entries a tap (Design 272's note).
- ✅ **S-98c** (v1.21.234) Desktop ✦: the S-95 strip inline after the count, clear of it (D-358). Then M28 (D-356) → `04-Roadmap-8.md`.
