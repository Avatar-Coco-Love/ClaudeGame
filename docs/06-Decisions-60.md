# 06 — Decisions log, part 60

Continues `06-Decisions-59.md` (part 59 at 7.6 KB after D-389; D-390 would pass 8 KB; same rules: supersede, never
edit; list rejected alternatives). D-390 on.

## D-390 — S-102c: the `seamrun` gate; `SEAM_PAY` Veil 5◆ + 4▲, Deep 7◆ + 6▲ (Build 323)
- `tools/seamrun.mjs` as `knotrun`: a lane to the cell one past the nearer end, in line with its leg (`laneEnd`), then
  each path cell beamed from the one before it, round the bend. Seam worth = the **pay** over seam time (spec); the lane's
  own ore is reported as "held gain", not banded.
- Start pay (3◆+1▲ / 4◆+2▲) read 0.38–0.43× the ring's mine (pay) → 5◆+4▲ / 7◆+6▲: seam ÷ mine Drift 1.17, Surge
  1.01; Surge ÷ Drift 0.934 (90 % 0.89–0.98, leave-one-out 0.92–0.95); snap 0 % (no cause seen); cut med 11.3 s;
  ~75 / 80 paid a mode over 32 seeds. `SEAM_LEN` kept (7–9). In smoke beside knotrun (`gates.cjs`), checks in `seam.cjs`.
- Guide test builds the pay text from `SEAM_PAY` (a tune moves no text).
- Rejected: held gain as the worth (D-328's knot rule): Surge ÷ Drift 1.19 (interval 1.10–1.29), Surge's faster lane
  digging, not the seam; would leave S-102d's 0.9–1.1 band at its edge. A longer seam first (spec: pay first).

## D-391 — B-158: site draws refuse a try without copying lists; knots test a near-grid (Audit 324)
- `seep` / `bolide` / `chord` / `temper` / `knot` draws built `[...taken, ...out]` on every try (up to 1000 a site):
  now `taken.some(f) || out.some(f)`. `knotSites` marks every cell < KNOT_GAP from a site in a grid, as `seamSites`
  does (same `hypot` test, so the same refusals). Sites byte-identical (16 seeds × 160 / 256 × plain + 4 leanings).
- `new Game` 256 ÷ plain: Knotted 1.15 → 1.02–1.05, Welling 1.09–1.13 → 1.03, all ≤ 1.09; plain 26.6 → 27.0 ms (noise).
- Rejected: raise the 1.15 cap (weakens a check); more reps / seeds in `buildRatio` (hides a real cost, slower smoke).
- Workflow (D-138): a gate within 5 % of its cap that fails once under load is measured alone in that session and its
  cost found there, not carried to the next audit (B-158 waited three sessions; the fix was five lines).

## D-392 — Owner directs session 325 to be a Design session (Design 325, overrides the rotation once)
- The counter made 325 a Build (S-102d). The owner directed a Design session to spec a third, moving boss. The
  rotation is not moved: 326 is a Build as the counter says (S-103a); the displaced S-102d waits behind M32 (D-394).
- Rejected: shift the whole rotation by one (D-235's "deferred from" is for a slot's type that must still come; a
  Build is next anyway); build S-102d first and spec after (the owner set the order).

## D-393 — M32 the Triad: a moving third boss, the capstone (Design 325; supersedes D-158's cut of "a roaming boss")
- D-158 / `04-Roadmap-3` M14 cut "a roaming boss" (M14 shipped two static lairs first). The owner asked for a harder
  third boss that moves, with pieces that interact; that cut is lifted for this one boss only.
- The Triad (`07-Build-Specs-47/48`, S-103a…d): a Heart that steps only through open cells by the flow field (never
  carves), three light Nodes turning round it, tethers Node ↔ Node. Shield: a Node is immune while linked; solid rock
  on a tether's line severs it (woven rock too: the Weave is a tool here). Re-knit at 4 s while the other two link;
  all three down bares the Heart, which speeds up while Nodes return one per 7 s. Drift: flees the core, tethers shove
  + heat; Surge: chases, tethers hurt, open Nodes fire embers. Same loot, one `triad` down flag (save 43).
- Placement: 256 only, rises at the Crucible's lair once Gyre and Crucible are down; leashed 24 cells, ring 4.
- Harder, measured: `bossrun --boss=triad` time median 1.5–2× the Crucible's (top build 0.67 min today), Surge deaths
  median ≤ 1, Surge / Drift 0.8–1.25. Beam hits through `beamFoes` (as the Burrower).
- Rejected: a Heart that carves (rock never shields, no strategy); Nodes that collide with rock (a chain physics system,
  not a rule you read); one boss per ring roaming (D-158's reason stands for the rest); a timed fight or phase attacks
  (length, not depth); a reward that unlocks something (progression layers must not repeat); fighting it in every
  world size (the 160 ending stays boss-free, Q-026).

## D-394 — Order: M32 before M31's last slice; the minor follows ship order (Design 325; applies D-357)
- Order (owner): S-103a → b → c → d, then S-102d (Grained leaning, M31's last slice). M27's e / f / g2 still go first
  once Q-067 / Q-068 are answered (D-355).
- D-357: a milestone's minor counts milestones in ship order. M32 ✅ ships first → **v1.25 = M32 the Triad**; M31 ✅
  then → **v1.26 = M31 the Seam**. Roadmap headings say "next minor" until then; `MINOR_NAMES` gets each when it ships.
- Rejected: hold M32's bump until M31 ships (a finished milestone with no version, D-357's reason); renumber M32 as
  M31b (milestone ids are never reused or bent); a 2.0 (no break in saves or play).

## D-395 — S-103a built: the Triad's Drift form as the rules read (Build 326, applies D-393)
- `triad.js`: the Heart is bare only while no Node stands (a lone returned Node shuts it, as "cut it to keep the Heart
  bare" reads); once bare, Nodes return one per 7 s until all three stand, then the 4 s re-knit rule again. The
  pieces join `beamFoes`; a shielded piece's hp is put back each frame (`triadHit` is the one rule). A reset heals it
  and walks it home on its own BFS (an unreachable Heart rests at once). Drift's shove uses TRIAD_TETHER_CD_S per
  tether. Drawn over the darkness (a body, never terrain: D-396). Save 43 `triad`.
- Probe (scratch, Drift, 8 seeds, top build): the world as played, the Heart corners itself in the lair in 4 steps,
  down median 33 s; a 1-cell tunnel: Nodes open 85 % of the time and reached along the tunnel's line, median 74 s
  (mid build: tunnel 144 s 8 / 8; lair 75 s, 7 / 8: one scratch-bot stall, S-103d's bot route). The beam-stops-at-rock risk does not bite: TRIAD_R / TRIAD_SPIN unchanged.
- Rejected: Heart bare while any Node is unlinked (a tunnel would bare it at once); a Node hit through rock (breaks
  "rock is the shield"); teleport home (the spec walks it); drawn under the light (read as a faint shape in the dark).

## D-396 — Every boss must read as a boss: S-103c splits (owner feedback, Build 326)
- Owner (chat): a friend fighting the 9-plate boss (the Crucible, while hit by enemies) took it for terrain. Wanted:
  the boss name at the top of the screen with a health bar, music that changes in the fight, a body outline / glow
  that reads "not rock". For all three bosses, not only the Triad.
- S-103c → **c1** banner + health bar + boss music + "not rock" outline for Gyre, Crucible and Triad; **c2** the
  Triad's own look, sounds, map, Guide row, ending row. Order: a → b → c1 → c2 → d (D-394 otherwise stands).
- Rejected: Triad only (the report was about the Crucible); one PR for c (two systems, D-063); a pop-up "Boss!" toast
  alone (gone in 3 s, no health read); recolour the plates (the ring's look stays; an outline adds, never replaces).

## D-397 — A tutorial is the lead candidate after M32 (owner feedback, Build 326)
- A friend asked for a tutorial: skippable, and a title-menu entry to a procedurally generated tutorial map, a new
  map each time with the same lessons in the same order. Logged as the lead candidate after M32 in `04-Roadmap-8`,
  not specced; Q-076 holds it for the post-Triad direction talk with the owner.
- Rejected: specced now (the owner sets the post-Triad direction); a fixed hand-made map (the friend asked for a new
  one each time; seeded lessons keep the order).
