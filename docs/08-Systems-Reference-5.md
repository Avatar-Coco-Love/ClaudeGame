# 08 — Systems Reference, part 5

Continues `08-Systems-Reference-4.md` (part 4 reached the 8 KB cap at Build 296). Same rule: one line per system; a new
system's line, or a later addition to a part-4 line, goes here.
- Knot on the map (S-99b3, `knotview.js` `drawKnotMarks` / `knotMapMark`, D-365): a seen live knot draws the ivory loop
  at its cell on the minimap and big map (noted as kind `knot`); freed or shattered, none. The minimap paints a `T.KNOT`
  cell in `KNOT_EDGE` (was the D-360 blue). Guide: a Knot row after Temper. Legend row "Knot" (S-99b3b, D-367: only Large text at 320 px may take 6 lines; `mapview.cjs` adds 360×640). Tests `knotmap.cjs`, `mapview.cjs`.
- Knot gate (S-99c, `tools/knotrun.mjs`, D-366): mid build on a Veil / Deep Relay pad (both sizes), cuts seen knots
  as the probe; d1 worth bands, d2 reported; in smoke (`knot.cjs`). `KNOT_PAY` 2◆+1▲ Veil / 3◆+2▲ Deep.
- World setup (Build 306, `worldsetup.js` `setupWorld`, D-370): Game's World + seeded sites + Spire stamp, in that order; `game.js` calls it once.
- Leanings (S-100a, `lean.js` / `leanui.js`, D-371 / D-373): New Cycle's chooser offers two seeded `LEANINGS` + Plain;
  the pick doubles one family's per-ring count (`siteCount`, passed to each draw); saved `lean` (format 40). `lean.cjs`.
  Read (S-100b, `leanview.js`, D-375): start toast, legend head, Nexus line, chooser glyphs, Guide card. `leanview.cjs`.
  Gate (S-100c, `tools/leanrun.mjs`, D-376): each family's own gate with `--lean` (+ `--mix` 160 / 256), Surge ÷ Drift
  interval meets 0.9…1.1; `new Game` per leaning ≤ 1.15× plain, timed in `lean.cjs` once the gates are idle.
  S-102d (D-417): fifth key `grained` (family `seam`, `seamrun` row; seamrun covers 160 / 256 by seed bit 0).
- Ledger (S-101a, `ledger.js`, D-379): `records.cycles[n].lean` (null = Plain; save 41), `leanBest`, `cleanCycles`
  (via `cleanRecords`), ending card rows "Leaning" / "Best <Name>" (`ledgerRows`); S-101b (D-381): chooser small line "Best <time>" /
  "Not finished yet" (`leanui.js`); S-101c (D-382): the title's cycle line (a button, cycle ≥ 1) opens the "Cycles" sheet
  (`ledgerui.js` `ledgerList`, a `back.js` layer): newest first, leaning glyph + name, time, Drift · Surge; S-101d (D-385): its text is
  `cycleLine` (a leaning world: that leaning's best or "first <Name> run"). `ledger.cjs`.
- Seams (S-102a, `seam.js` / `seamview.js`, D-383 / D-387): 3 Veil + 3 Deep bent 7–9-cell T.SEAM paths (hp dense); cut
  in grain (an end / next to an open cell) the last pays SEAM_PAY, else snap to dense. Save 42 `seams` / `seamSkip`. `seam.cjs`.
  S-102b (D-388): front caps pulse, warn tick out of grain (`seamHit`), click / chime / crack, map path + legend, Guide row. `seamview.cjs`.
  S-102c (D-390): `tools/seamrun.mjs` gate (smoke) set SEAM_PAY 5◆+4▲ / 7◆+6▲ (pay ÷ mine 1.17 / 1.01, Surge ÷ Drift 0.93).
- The Triad (S-103a, `triad.js`, D-393 / D-395): rises at the Crucible's lair once both bosses are down; Heart steps open
  cells (Drift: away), 3 Nodes shielded while linked (rock on a tether cuts it), re-knit 4 s, bare Heart, loot once. Save 43 `triad`. `triad.cjs`.
- Triad reads (S-103c2, `triadview.js`, D-401): look per state, map mark + legend, snap / knit / rise / break, MUSIC_HEART
  while bare, Guide "Bosses" row, ending "Bosses n / 3". `triadview.cjs`, `audio.cjs`.
- Triad gate (S-103d, `tools/triadbot.mjs` + `bossrun --boss=triad`, D-405): surgebot route `triad`, gated in `triad.cjs`
  (8 seeds: all down, Surge ÷ Drift 0.8–1.25, Surge deaths med ≤ 1, median 1.5–2× the Crucible's per mode).
- Boss read (S-103c1, `bossbar.js`, D-400): engaged = live Crucible / Gyre within BOSS_WAKE_R, risen Triad within TRIAD_ENGAGE_R;
  banner (name + one hp bar) placed clear of the HUD, MUSIC_BOSS layer, BOSS_OUTLINE frame over the dark. `bossbar.cjs`.
- Tutorial (S-104a, `tutorial.js`, D-407 / D-409): title `#tutorial-btn` → fresh 160 Drift world, arena (bedrock band at
  TUT_R 14, seeded 8-cell vein), lessons 1–6 in the hint slot on realized state (S-104b, D-411: upgrade, Surge + one
  Glitch down a cut lane), the finish card `tutcard.js` (S-104d1, D-414: lesson 6 in Drift scrolls the Matrix's Surge switch in, `.tut-pulse`); never saved (`persist` skips it). `tutorial.cjs`; gate `tools/tutorialrun.mjs` (S-104d2, D-416: 32 seeds, median ≤ 45 s, lesson ≤ 30 s), Guide row `.g-tut`. First-run offer (S-104c,
  D-412, `tutoffer.js`): New World with no save and `settings.tutorialAsked` unset → Tutorial / Skip; `tutoffer.cjs`.
- Hallmark (S-105a, `hallmark.js`, D-419 / D-420): `hallmark(game)` → null (Plain) or `{ fam, done, of, lost }` from the
  leaning family's site states (`HALL_FAMS`, config-2; seeps by `woke`; skip list excluded); legend head "· Hallmark n / N"
  / "lost" / "Hallmarked ✓" (`hallText`); `hallNote` toasts made / lost once a world (main.js). `hallmark.cjs`.
  S-105b (D-422): `hallDim(g, fam)` → the family's draw*Marks also draw unseen live sites at `HALL_DIM` 0.35 (map + minimap). `hallmap.cjs`.
  S-105c (D-423): `recordCycle` writes `hall: true` when `hallMade`; Cycles sheet "· ✓ Hallmark", chooser ✓ (`leanHalled`); save 44.
  S-105d1 (D-425): Guide row "Hallmark" under Leanings (`HALL_CARD`); `tools/hallrun.mjs` tours a leaning world with each
  family gate's own step (`tour` option of knot / chord / seep / bolide / seamrun). S-105d2 (D-426): its smoke gate
  (`hallVerdict`, 16 seeds × 2 modes; chords struck with Focus; `HALL_GATE_MIN` 40).
- **Dense mark** (S-106b1, D-430): `terrain.js paintDenseMarks` → diagonal hatch on dense cells, greys (D-476) (`DENSE_MARK`), in the
  chunk cache, every ring; colours.cjs shape `dense`. `densemark.cjs`.
- **Ore pings** (S-106b2, D-432): `oreping.js orePing` → a Scanner ore ping on the minimap / big map is its pickup glyph at
  0.45 scale (◆ ▲ ● ≈ ⬟), one draw per mark; cache / Anomaly pings stay squares; the legend's Ping row uses it too. `oreping.cjs`.
- **The Antipode** (S-107a, D-434 / D-436; look `antiview.js` + banner, S-107c1, D-439): `anti.js` → under the Gyre's lair, rises once the Gyre is down; intent = the
  core's mirror through C × ANTI_K; pinned (I solid, stopped short) = open to the beam; bores rock toward I; Drift touch
  shoves + heats; Surge: your held beam mirrored back from I (buried while pinned, 8 / s, D-438); save 45 `anti`; at each rise its rim re-forms as rock past 3.5 cells, a doorway kept (D-437). Numbers `config-2.js` ANTI_*. `anti.cjs`. S-107c2 (D-440 / D-441): ANTI_PIN 0.4; sounds anti* (`audio.js`); map rhombus + legend row (`antiview.js`); Guide row; ending n / 4. S-107d (D-443): gate `bossrun.mjs --boss=anti` (`antibot.mjs`), ANTI_HP 240. B-171 (D-444): pinned, it holds its pin point while your mirror stays within ANTI_HOLD 0.5 cell. S-107e (D-445): it bores ore too (no yield).
- **The World code** (S-108a, D-446 / D-448): `worldcode.js` `encode` / `decode` (8 Crockford chars: seed + lean + check
  mod 61); a New Cycle's finish keeps `records.cycles[n].seed` (save 46); shown on the Ending card (tap to copy) and the Cycles sheet; S-108b (D-449): typed on the New Cycle card (`leanui.js`) it begins that world. S-109a (D-451): `worldRuns` → "This world" on the Ending, "run k of n · best" on the sheet. `worldcode.cjs`. S-110a (D-457): `?w=` → `worldlink.js` (`worldlink.cjs`).
- **The ▲ wall** (S-110c, D-454 / D-456): `prismwall.js` `prismWall` → `prismHint(mode)` (`config.js`, `PRISM_D` 32) ends the
  Core tab; `prismWallHint` puts it in the hint slot before the ◆ line until a ▲ is carried or banked. `prismwall.cjs`.
- **The goal line** (S-111a, D-459 / D-460): `spirehint.js` `goalHint` → `goalText(g)` (S-112a, D-465: "(you: n)" live) in the hint slot after the ▲ wall, from the
  first upgrade until a Spire is seen (not the tutorial); Guide "Spires"; finish card line. S-111b (D-462): `spireNeed` in an unfed Spire (fed live), `spireTip` last. `spirehint.cjs`. S-112b (D-467): `drawSpireBand`, the map's band rings. `spireband.cjs`.
