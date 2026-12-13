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
   - a colour-blind-safe option: every read that colour alone carries (Glitch kinds, site states, ring tints, map
     marks, HUD bars) also differs in shape, pattern or brightness, or a Settings palette swaps the hues;
     measured, not eyeballed (simulated deuteranopia / protanopia / tritanopia contrast between each pair);
   - ✅ a 320 × 568 Large-text sweep of every sheet (S-106a, Build 351, D-428: `textsweep.cjs`);
   - an old-phone frame budget (`tools/perf.cjs` at 4–6× CPU throttle) and what `graphics: 'auto'` drops first.
4. **During the closed test:** tester bugs and onboarding first; each fix a normal Build slice.
5. **After launch, a design session plans:** a **fourth boss** first (two forms: fought in Surge, solved in Drift, same
   reward; the `bossrun` gate and S-103c1's shared boss reads exist). Cycle depth (more leanings / Ledger goals) only if
   play data shows New Cycles are played: M29, M30 and M34 were all cycle depth.

## Parked (not cut; revisit after launch)
- A new ring or biome: the biggest, riskiest item (world gen, save upgrade, both-mode gates) while five rings and many
  sites exist; testers are likelier to ask for less to learn than for more world.
- The cosmetic supporter purchase (D-324): Play Billing in a TWA is a payments integration; only with an audience.
- A seeded share code (compare runs without accounts): small, no accounts; a design session decides.
