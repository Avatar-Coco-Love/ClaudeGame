# 04 — Roadmap, part 8: M28 on

Continues `04-Roadmap-7.md` (M25–M27 and the patch slices; part 7 near 6.5 KB at Design 292). One milestone closes
its loop before the next starts (D-181). Debt lives in `04-Roadmap-4.md` / `-9.md`. M27's e / f / g2 stay parked in part 7
until the owner answers Q-067 / Q-068 (D-355); then they go next after M28's open slice.

## ✅ M28 — The Knot (v1.22.244): a lumen knot you cut free by carving a ring round it (D-356, `07-Build-Specs-41.md`) → next minor (D-357)
Order (D-357, D-362): S-98c (part 7) → a → b1 → b2 → b3 → c (b2…c: `07-Build-Specs-42.md`).
- ✅ **S-99a** (v1.21.236, D-360) sites (4 Veil + 4 Deep, sealed 5×5, all sizes), `T.KNOT`, the 8-connected island rule (≤ 9 cells frees,
  any carver, woven rock ignored), pay once, a hit knot shatters (hp 6), save (`knots`, `knotSkip`).
- ✅ **S-99b1** (v1.21.237, D-361) look (interlaced loop mark, ivory edge), the islet's faint outline at ≤ 18 cells, warn tick / chime / crack, toasts, hint.
- ✅ **S-99b2** tie marks on the cells still tying a half-cut moat (replaces the outline, which never showed in play); a 1–2-frame graze no longer ticks or hints (D-362).
- ✅ **S-99b3** (v1.21.241, D-365) map mark (ivory loop; minimap cell ivory), Guide row.
- ✅ **S-99b3b** (v1.22.244, D-367) legend row "Knot"; fit ≤ 6 lines only at 320 Large, 360×640 added (≤ 5). M28 ✅.
- ✅ **S-99c** (v1.21.242, D-366) `knotrun` gate: d1 knot ÷ mine 1.23 / 1.04, Surge ÷ Drift 0.96, shatter 2.2 %, cut 4.6 s;
  `KNOT_PAY` cut to 2◆+1▲ / 3◆+2▲; d2 reported (0.6×).
- Cut (D-356): mirror cells, fault chains, a 4-connected island, an unbreakable knot, pay by islet size (Q-069),
  Shoal / Kiln knots, an Echo moat order.

## ✅ M29 — Leanings (v1.23.252): a New Cycle's world leans one way, picked on the card (D-371, `07-Build-Specs-43.md`)
Order (D-372): a → b → c. Cycle 0 never leans; nothing carries but the pick's world (D-062).
- **S-100a** ✅ (Build 308, D-373) the pick (two seeded leanings + Plain on the New Cycle card, `leanui.js`), one family × 2 via `siteCount`
  (`lean.js`), per-game site maxima, save (`lean`, format + 1). `lean.cjs`.
- **S-100b** ✅ (Build 310, D-375) reads: start toast, legend header "Leaning: …", Nexus line, Guide card, family glyphs on the chooser.
- **S-100c** ✅ (Build 311, D-376) `leanrun` gate (32 seeds, 160 / 256): each family's own gate passes doubled; Surge ÷ Drift
  knotted 1.00, resonant 0.94, welling 0.91, heavy 1.01 (90 % interval meets 0.9…1.1); `new Game` ≤ 1.10× plain. x stays 2. M29 ✅.
- Cut (D-371): harder cycles, a random leaning, stacking, Temper × 2, halving a family, new kinds per leaning.

## ✅ M30 — The Ledger: every finished cycle records its leaning; the New Cycle card reads it back (D-377, `07-Build-Specs-44.md`) → v1.24
Order (D-378): a → b → c. No gate (nothing pays or places differently); M27's e / f / g2 go first once Q-067 / Q-068 are answered.
- **S-101a** ✅ (Build 313, D-379) the Ledger: `records.cycles[n].lean`, `ledger.js` `leanBest`, save + 1 (old entries Plain), ending card "Leaning" / "Best <Name>".
- **S-101b** ✅ (Build 315, D-381) the chooser's small line reads the Ledger: "Best 18:42" / "Not finished yet".
- **S-101c** ✅ (Build 316, D-382) the Cycles sheet from the title's cycle line (`ledgerui.js`): one row a finish (leaning, time, Drift · Surge Spires). M30 ✅ → v1.24.257.
- Cut (D-377): first-finish rewards, a biased offer (Q-072), online boards, per-leaning feats, a seventh site kind, deleting rows.
- **S-101d** ✅ (Build 318, D-385) follow-up: the title line names this leaning's own best ("first Heavy run" before one).

## ✅ M31 — The Seam (v1.27.282): a bent line of grain rock, cut end to end along its grain or it snaps (D-383, `07-Build-Specs-45.md`) → v1.27 (D-406)
Order (D-384, D-394, D-406): S-101d → a → b → c → M32 (S-103a…d) → M33 (S-104a…d) → d. No owner step; M27's e / f / g2 still go first once Q-067 / Q-068 are answered.
- **S-102a** ✅ (Build 320, D-387) the rule (in grain = an end or next to an open path cell; else snap), 3 sites a Veil / Deep ring, pay once, save 42, first look.
- **S-102b** ✅ (Build 321, D-388) reads: front cap, warn tick, sounds, map mark, Guide row, legend row (≤ 6 lines at 320 Large).
- **S-102c** ✅ (Build 323, D-390) `seamrun` gate: pay 5◆+4▲ / 7◆+6▲, seam ÷ mine 1.17 / 1.01, Surge ÷ Drift 0.93, snap 0 %.
- **S-102d** ✅ (Build 341, D-417) the "Grained" leaning (two of five offered, each 38–42 %); seams × 2 (mean 5.9 a ring), `leanrun` seam row; M31 ✅ v1.27.
- Cut (D-383): partial pay (Q-073), branching or healing seams, a timed seam, unbreakable cells, Hearth seams.

## M32 ✅ — The Triad: a moving third boss whose shield is the rock round it (D-393, `07-Build-Specs-47/48`) → v1.25 (D-394)
Order (owner, D-394, D-396): a → b → c1 → c2 → d, before S-102d. Capstone: 256 only, rises at the Crucible's lair once Gyre and
Crucible are down. Supersedes M14's cut of "a roaming boss" for this one boss (D-393).
- **S-103a** ✅ (Build 326, D-395) Drift form end to end: Heart, 3 Nodes, tethers cut by rock, re-knit, bare Heart,
  loot, `triad` flag (save 43), rise, basic draw. Probe: tunnel median 74 s, lair 33 s (top build).
- **S-103b** ✅ (Build 327, D-398) Surge form: chases, linked tethers hurt, open Nodes fire embers.
- **S-103c1** ✅ (Build 328, D-400) every boss reads as one: name + health bar at the top, boss music layer, outline.
- **S-103c2** ✅ (Build 329, D-401) the Triad's reads: look, sounds, map mark + legend, Guide row, "Bosses n / 3".
- **S-103d** ✅ (Build 331, D-405) `bossrun --boss=triad` gate: Drift 1.17 / Surge 1.07 min (1.75 / 1.55× Crucible), ratio 0.841; M32 ✅ v1.25.
- Cut (D-393): a carving Heart, Nodes that collide, other Node counts, 160 / every-ring Triads, unlock rewards, saved
  fight state, phase attacks.

## ✅ M33 — The Tutorial (v1.26.281): a fenced arena from a fresh small world, six lessons in order, never saved (D-406 / D-407, `07-Build-Specs-49.md`) → v1.26
Owner (D-406, resolves Q-076): next after M32, before S-102d. Pillars 4 and 2. Run: a → Audit 334 → b → c → Design 337 ✅ → d1 → Audit 339 → d2 (D-413).
- **S-104a** ✅ (Build 333, D-409) the arena (160 world, bedrock ring at 14 cells, seeded vein) + lessons 1–4 in the hint
  slot; title-row "Tutorial" button; never saved (the stored save unchanged).
- **S-104b** ✅ (Build 335, D-411) lessons 5–6 (Upgrade, Surge: one seeded Glitch down a cut lane) + the finish card.
- **S-104c** ✅ (Build 336, D-412) the first-run offer on New World (Tutorial / Skip), a Settings flag, no save format change.
- **S-104d1** ✅ (Build 338, D-414) lesson 6: the open Matrix scrolls the Surge switch in and pulses it (B-163 fixed).
- **S-104d2** ✅ (Build 340, D-416) `tutorialrun` gate (32 / 32, median 8.8 s ≤ 45), Guide row; M33 ✅ v1.26. B-164 fixed.
- Cut (D-407): a hand-made map, characters or voice, teaching Scanner / beam modes / crafting / sites (Q-077), rewards, a tutorial save, a forced run.

## M34 ✅ — The Hallmark: a leaning world's doubled family, every site spent well (D-418 / D-419, `07-Build-Specs-50.md`) → v1.28
Run: a → Audit 344 → b → c → Design 347 → d1 → Audit 349 → d2. No owner step.
- ✅ **S-105a** (Build 343, D-420) the rule (`hallmark.js`), the legend line "Hallmark n / N", one toast when made or lost; no save change.
- ✅ **S-105b** (Build 345, D-422) the leaning's family on the map, unseen sites dim.
- ✅ **S-105c** (Build 346, D-423) the Ledger keeps it (save 44), sheet + chooser ✓.
- ✅ **S-105d1** (Build 348, D-425) `hallrun` tour (report only) + Guide row. ✅ **S-105d2** (Build 350, D-426) the `hallrun` gate in smoke (all 5 leanings PASS, last spend 2–8 min); M34 ✅ v1.28.
