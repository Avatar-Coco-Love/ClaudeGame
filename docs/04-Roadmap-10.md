# 04 — Roadmap, part 10: after M34, launch first (D-427)

Owner's ask (chat, session 350): weigh an outside expansion brief (Play launch, bosses, cycle depth, a new ring,
accessibility, a supporter purchase) and fold the useful parts into the plan. Ordered; each needs a design D-xxx and
specs (`07`) before its build slices. The Debt list stays in `04-Roadmap-9.md`.

## Order
1. **M34 ✅** (S-105d2) closes v1.28.
2. **Play Store (M27's owner steps, `11`).** The blocker is the owner's answer to Q-067 and the package id (permanent once
   uploaded); then S-96f (asset links), the signed bundle, the closed test. Q-068 (feedback endpoint) does not block it.
3. **M35 Launch prep: reading and devices** (accessibility before testers, not a side item). Already built: Large text
   (S-40), key remapping (S-39), reduced motion, graphics auto. Gaps to spec (Design 352):
   - colour-blind reads: `tests/colours.cjs` (S-40) already checks every colour-only pair under three CVD simulations
     (D-427 missed it). Design 352 measured the two that escape it: ✅ S-106b1 dense rock gets corner ticks (Build 353,
     D-430; Hearth rock / dense ΔE 2 under protanopia), ✅ S-106b2 minimap ore pings carry the ore's glyph (Build 355, D-432). No palette setting;
   - ✅ a 320 × 568 Large-text sweep of every sheet (S-106a, Build 351, D-428: `textsweep.cjs`);
   - ✅ S-106c the old-phone budget (Build 356, D-433: Auto at L2 in 6 s, L2 ÷ L0 0.24–0.30, no draw change). **M35 ✅ v1.29.**
4. **During the closed test:** tester bugs and onboarding first; each fix a normal Build slice.
5. **After launch, a design session plans:** a **fourth boss** first (Design 357 specced it while Q-067 waits, D-435:
   **M36 the Antipode** below; two forms: fought in Surge, solved in Drift, same
   reward; the `bossrun` gate and S-103c1's shared boss reads exist). Cycle depth (more leanings / Ledger goals) only if
   play data shows New Cycles are played: M29, M30 and M34 were all cycle depth.

## M35 ✅ — Launch prep: reading and devices (D-427 / D-429, `07-Build-Specs-51.md`) → v1.29
- ✅ S-106a (D-428), ✅ b1 (D-430), ✅ b2 (D-432), ✅ c (D-433): item 3 above.

## M36 ✅ — the Antipode, the fourth boss (D-434 / D-435, `07-Build-Specs-52.md`) → v1.30
- ✅ S-107a the mirror, the pin, the bore (Drift form, save 45; D-436) · ✅ Q-079 its reach: a re-formed rim, K 2 (D-437) · ✅ b Surge's mirrored beam (D-438) · ✅ c1 banner + look (D-439) · Design 362: c2 / d refined (`07-…-53`, D-440) · ✅ c2 pin fix + reads (sounds,
  map, Guide, ending n / 4; D-441) · ✅ d `bossrun --boss=anti` gate, ANTI_HP 240 (D-443): **M36 ✅ v1.30.** Play steps still go first once Q-067 lands.
- After: B-171 pin hold (D-444) · Design 367: Q-080 → D-445, ✅ **S-107e** the bore opens ore (no yield; `07-…-54`; Build 368).

## M37 — the World code (D-446, `07-Build-Specs-54.md`) → v1.31 ✅
- While Q-067 waits (Play steps first the day it lands): ✅ S-108a the code (seed + leaning + check, 8 characters) kept in
  the Ledger (save 46) and shown on the Ending and the Cycles sheet (Build 370, D-448) · ✅ S-108b typed on the New Cycle card to play it
  (Build 371, D-449): M37 ✅ v1.31.

## M38 — the world remembered (D-450, `07-Build-Specs-55.md`) → v1.32 ✅
- While Q-067 waits (Play steps first the day it lands): ✅ S-109a a replayed code's best run on the Ending and the Cycles
  sheet (no save change; Build 373, D-451) · ✅ S-109b the Cycles sheet's code copies; "Play again" fills the New Cycle
  field (Build 375, D-452): M38 ✅ v1.32.

## M39 — the world link (D-453, `07-Build-Specs-56.md`) → v1.33 ✅
- First (Design 377, D-454; onboarding, item 4): S-110c the ▲ wall says where ▲ grows (Core tab + hint slot; B-173 Guide) ✅ (D-456).
- While Q-067 waits (Play steps first the day it lands): ✅ S-110a a `?w=` address opens that world (an ended save: New
  Cycle filled; else it waits in settings with a title line; Build 380, D-457) · ✅ S-110b the copied text carries the link; "Play again"
  once per world (its best run; Build 381, D-458): M39 ✅ v1.33.

## M40 — the goal said (D-459, `07-Build-Specs-57.md`) → v1.34 ✅
- Onboarding (item 4; Design 382 found no screen names the goal before a Spire is met): S-111a the goal line ✅ (D-460; hint,
  Guide, tutorial card) · S-111b a found Spire says it needs 80 ▲ ✅ (D-462, Build 385): M40 ✅ v1.34. Play steps first the day Q-067 lands.

## M41 — the way out (Design 387, D-464, `07-Build-Specs-58.md`) ✅ v1.35
- Onboarding (item 4; no screen measures the goal's 64 cells): S-112a ✅ the goal line says how far you are (live
  "(you: n)", D-465) · S-112b ✅ the map view rings the Spire band while any is unseen (D-467): M41 ✅ v1.35. Play steps first the day Q-067 lands.

## M42 — the steady glow (Design 392, D-469, `07-Build-Specs-59.md`) → the next minor when it closes (D-499)
- Rewarding first (Q-083; no 15-min stretch with nothing to buy): S-113a ✅ refract (D-470) + B-178 ✅ the ▲
  wall line wins the hint slot · S-113b ✅ haptics on touch (D-472) · S-113c the `pacerun` gate closes M42 (redrawn in `07-…-65`, D-501 / D-502: prices, the thief's bite, a share of seeds). Play steps first the day Q-067 lands.

## Parked (not cut; revisit after launch)
- ~~A new ring or biome~~ cut (Design 392, D-469: a steadier reward serves the five words first).
- The cosmetic supporter purchase (D-324): Play Billing in a TWA is a payments integration; only with an audience.
- ~~A seeded share code~~ → M37 the World code (D-446).
- A daily world, ghost runs (D-450: cycle depth with no play data).
