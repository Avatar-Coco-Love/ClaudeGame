# 04 — Roadmap, part 6: M20 on

Continues `04-Roadmap-5.md` (M16–M19). One milestone closes its loop before the next starts (D-181). VERSION: M20 → 1.15.
Debt lives in `04-Roadmap-4.md`.

## Before M20
- ~~**S-78b2b**~~ built (Build 195, v1.14.136, D-236 / D-239): slot 'alt' default, 16-seed gate run, `TRACER_TAKE` 34,
  a lured Feint still reads, `DECOY_HOLD_S` 3.

## M20 ✅ — The Weave: the beam lays short-lived rock (D-237, `07-Build-Specs-24.md`) → v1.15
- ~~**S-79a**~~ built (Build 196, v1.14.137, D-240). Research `weave` ● 45: a beam mode that lays `T.WOVEN` cells (1 ◆ carried each, 45 s, ≤ 24, unsaved, not in the Nexus ring).
- ~~**S-79b**~~ built (Build 198, v1.14.139, D-242): a sealed hunter waits at the wall (B-120), a lay waits for the aim (B-121); `weaveseal.cjs`.
- ~~**S-79c**~~ built (Build 201, v1.14.142, D-245): `huntrun --weave` report. 16 seeds: Drift saving 20 %, Surge −2 % (Kiln Surge
  worse), floor + sealed arrivals ok; `WEAVE_LIFE_S` 30 / 60 tried, neither in band (Q-052).
- ~~**S-79d1**~~ built (Build 203, v1.14.144, D-248): `huntrun --why` (+ `--seed=k`). Cause: B-123, a foe on the core is unbeamable
  (half of Shoal / Kiln Surge contacts are pins); its fix drops Surge's hunter cost out of band, so it is split out.
- ~~**S-79d1b**~~ measured, not merged (Build 205, D-250); Design 208 (D-253): the Deep's 8-seed floor reads noise
  (sd 8–16 % a seed). Replaced by **S-79d1b2** (`07-Build-Specs-26.md`): hunter-only fix, knobs read at 32 seeds until
  Deep Surge costs ≥ 4 %, every gate named; huntrun prints ± per row. Build 211 (D-257): best 3.7 ± 2.6 %, not
  merged; only the ± line shipped (v1.14.152). Design 212 (D-258): the Deep Surge face is priced in hull near home;
  no knob lifts it without breaking the outer rings. ~~**S-79d1b3**~~ built (Build 213, v1.14.154, D-259): the fix on
  D-250's base, the floor reads "no face pays" (> −2 SE) plus a pooled 2 SE power check; all gates pass.
- ~~**S-79d2**~~ read (Build 215, v1.14.156, D-262): the Weave bounds fail at 32 seeds (Drift −32 %, Surge −25 %) and on
  every add-on knob; they stay a report (+ a ◆-refunded saving: 7 / 3 %). Design 217 (D-264): a close seal is worse
  too; the saving measures the bot, so it stays a report.
- ~~**S-85**~~ built (Build 220, v1.15.161, D-268): a cell that opens by itself gives its ◆ back to cargo. M20 closed.
- Cut (D-237): permanent rock, a Crafting wall, an Echo that weaves, Weave upgrades, a second woven kind, a fourth hunter.

## Balance (D-265): the hunter band's 16-seed pass was a draw (32 seeds: 0.65, Kiln Surge)
- ~~**S-86**~~ built (Build 221, v1.15.162, D-269): Surge hunters −4 contact a ring past the Deep; band 0.968 at 32
  seeds (interval 0.71–1.30); smoke's band gate reads 32 seeds.

## Owner feedback, session 207 (D-252; the minimap swipe-through shipped). In this order, each ≤ 1 PR:
- ~~**HUD mockups**~~ owner picked D + E (Q-054, D-255): ~~**S-83** HUD card~~ built (session 209, v1.14.150).
- ~~**S-84** Settings → Faceted rock switch~~ (owner idea, D-256) built (session 210, v1.14.151).
- ~~**Guide** in the menu (**S-81**)~~ built (session 216, v1.14.157, D-263, `guide.js`, `guide.cjs`). First-time labels: later, if asked.
- ~~**Map zoom + pan** (**S-82**)~~ built (session 218, v1.14.159, D-266, `mapgesture.js`, `mapzoom.cjs`).

## After M20: owner ideas (session 199, D-243)
- ~~**S-80 faceted rock**~~ built (Build 206, v1.14.147, D-251, `facets.js`): a hashed world-space lattice of lit triangles
  in each cell's edge colour, not on open / woven / bedrock cells, off on graphics Low; `facets.cjs`. The owner's
  non-square ask stays answered by D-243 / D-247 (square grid, neon edge on the cell edge).
- ~~**M21 candidate: the Gel**~~ (Q-051) → M21 below (D-270). Pockets of glowing gel in the deep rings. The beam can't cut it; you push through
  (drag on realized velocity, intent untouched), beam range and light shrink inside, it clings a few seconds after.
  Suspended crystals gathered by moving through (the first income not mined), one creature seen only by its ripples
  (a Surge ambush, a Drift tracking puzzle, same reward). Must cost and pay for real, unlike the cut Current Anchor (D-134).

## M21 ✅ — The Gel: four Deep pockets you push through (D-270, `07-Build-Specs-28.md`) → v1.16
- ~~**S-87a** pockets: drag + cling (realized only), beam range and light × 0.6, look, map legend, `gelSkip` save.~~ Built 223 (D-271).
- ~~**S-87b** beads: 6 a pocket, 1 ▲ by touch, regrow 1 / 120 s of play, saved counts.~~ Built 225 (D-273).
- ~~**S-87c** the Ripple: Surge ambush, Drift tracking, same reward (refill + 3 ▲), back after 300 s.~~ Built 226 (D-274).
- ~~**S-87c2** a Ripple on the core is beamable (B-134), its wounds last between surfacings (beam 0 can win), beads 6 px.~~
  Built 228 (D-276).
- ~~**S-87d** `gelrun` gate: gel ▲ / min Drift / Surge 0.8–1.25 at 32 seeds; M21 ✅.~~ Built 230 (D-278): 1.019, M21 ✅.
- ~~Design picks M22~~ (Design 231, D-280); ~~refine S-88a…c~~ (Design 232, D-281). `gelrun --start` weighed (D-279): stays a report (the build, not the mode).
- Cut (D-270): gel in the Shoal / Kiln, foes slowed, gel upgrades, a new currency, a cuttable gel.

## M22 ✅ — The Geode: ore you grow in rock you choose (D-280, `07-Build-Specs-30.md`) → v1.17
- ~~**S-88a**~~ (Build 233, D-282) craft (● 2 ▲ 4 ◆ 20), place (Hearth / Veil / Deep, ≤ 3), grow 1 ROCK neighbour into the ring's ore at
  3 worth / min (Crystal 40 s, Prism 90 s; ≤ 8 standing), mined cells re-crust to ROCK and regrow, save (format + 1). D-281.
- ~~**S-88b**~~ (Build 235, D-284) map mark, legend row, Guide card (Craft group), growth toast (≤ 1 / min after a deposit) and chime.
- ~~**S-88c**~~ (Build 236, D-285) `geoderun` gate PASS: 1.149, share 18.9 / 15.0 %, pay back 13.9 min; B-138 diagonals; M22 ✅.
- ~~Design 237 picks M23~~ (D-286, below); Q-059 settled: a fair Surge cost (D-287).
- Cut (D-280): Shoal / Kiln Geodes, upgrades, growth into DENSE or open floor, ● growth, foes that drain it, light needs.

## M23 ✅ — The Chord: resonant rock that pays only when struck whole (D-286, `07-Build-Specs-31.md`) → v1.18
- ~~**S-89a**~~ ✅ Build 238 (v1.17.179, D-288): sites (6 Veil, 6 Deep; 3–4 cells round a rock centre), the 4 s window, pay / silence, heal, save (format + 1).
- ~~**S-89b**~~ ✅ Build 240 (v1.17.181, D-290): synced pulse, window blink + countdown arc, notes / resolve / thud, map triad + legend, Guide row.
- ~~**S-89c**~~ ✅ Build 241 (v1.18.182, D-291): `chordrun` PASS (solvable 76.5 %, Surge ÷ Drift 0.913), `CHORD_HP` 0.55; M23 ✅.
- ~~Design 242~~: play-tested; Pulse stands, S-90 marks a release that breaks (D-292); M24 picked (D-293).
- Cut (D-286): Hearth / Shoal / Kiln chords (Q-060), ● pay, regrowth, refunds on a miss, Echo strikes, chord upgrades.

## M24 — The Seep: a spring of light you steer by carving (D-293, `07-Build-Specs-32.md`) → v1.19
- ~~**S-90**~~ ✅ Build 243 (v1.18.184, D-294): break mark while charging; `chordrun` Pulse 42 / 46 resolved (Drift).
- ~~**S-91a**~~ ✅ Build 245 (v1.18.186, D-296): springs (3 Veil, 3 Deep), wake, 40-cell flood at 3 / s, steeped +1, save 35.
- ~~**S-91b**~~ ✅ Build 246 (v1.18.187, D-297): flood fill + front, steeped line, dormant dot, map + legend, Guide, drip.
- ~~**S-91c**~~ ✅ Build 248 (v1.19.189, D-301): `seeprun` PASS, Surge ÷ Drift 1.03, share 3.2–3.4 % at `SEEP_BONUS` 2. **M24 ✅**
- ~~Design 247~~: Seeps play-tested (a line steeps twice a room, D-299); legend kept at 5 Large lines (D-298); M25 the
  Bolide picked (D-300), next in `04-Roadmap-7.md`.
- Cut (D-293): a tap that pays alone, flood light, creature effects, Hearth / Shoal / Kiln springs (Q-061), regrowth, upgrades.
