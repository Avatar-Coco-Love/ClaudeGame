# 04 — Roadmap, part 6: M20 on

Continues `04-Roadmap-5.md` (M16–M19). One milestone closes its loop before the next starts (D-181). VERSION: M20 → 1.15.
Debt lives in `04-Roadmap-4.md`.

## Before M20
- ~~**S-78b2b**~~ built (Build 195, v1.14.136, D-236 / D-239): slot 'alt' default, 16-seed gate run, `TRACER_TAKE` 34,
  a lured Feint still reads, `DECOY_HOLD_S` 3.

## M20 — The Weave: the beam lays short-lived rock (D-237, `07-Build-Specs-24.md`) → v1.15
- ~~**S-79a**~~ built (Build 196, v1.14.137, D-240). Research `weave` ● 45: a beam mode that lays `T.WOVEN` cells (1 ◆ carried each, 45 s, ≤ 24, unsaved, not in the Nexus ring).
- ~~**S-79b**~~ built (Build 198, v1.14.139, D-242): a sealed hunter waits at the wall (B-120), a lay waits for the aim (B-121); `weaveseal.cjs`.
- ~~**S-79c**~~ built (Build 201, v1.14.142, D-245): `huntrun --weave` report. 16 seeds: Drift saving 20 %, Surge −2 % (Kiln Surge
  worse), floor + sealed arrivals ok; `WEAVE_LIFE_S` 30 / 60 tried, neither in band (Q-052).
- ~~**S-79d1**~~ built (Build 203, v1.14.144, D-248): `huntrun --why` (+ `--seed=k`). Cause: B-123, a foe on the core is unbeamable
  (half of Shoal / Kiln Surge contacts are pins); its fix drops Surge's hunter cost out of band, so it is split out.
- **S-79d1b** B-123 fix + Surge retune: measured, not merged (Build 205, D-250). Fixed for every foe it breaks the Lens and
  Burrower gates; fixed for hunters only, with tier cap 3 + Pincer 9, the 16-seed hunter gate passes but the 8-seed Deep
  Surge floor fails (−1.7…−6.3 %) under every knob. Design 207 (Q-053) re-specs it.
- **S-79d2** the Weave bounds join smoke on the hunter gate run, once Q-052 (Design 207) brings Surge's saving in band. **M20 done → v1.15.**
- Cut (D-237): permanent rock, a Crafting wall, an Echo that weaves, Weave upgrades, a second woven kind, a fourth hunter.

## Owner feedback, session 207 (D-252; the minimap swipe-through shipped). In this order, each ≤ 1 PR:
- **HUD mockups** (top-left): a page with 4–5 variations at real phone size (compact icon row, thin cargo / integrity
  bars, a grouped card, minimal show-on-change, an arc around the core), each in Drift and Surge. The owner picks one
  (Q-054); it becomes a spec. No HUD code changes until then.
- **Guide** in the menu: one card per function button (icon, name, what it does, its key) plus Drift / Surge and the
  resources. Read when wanted, never forced; optional first-time labels later.
- **Map zoom + pan**: pinch / drag on touch, wheel / drag on desktop, a re-centre button; a tap after zoom or pan
  must not close the map by accident.

## After M20: owner ideas (session 199, D-243)
- ~~**S-80 faceted rock**~~ built (Build 206, v1.14.147, D-251, `facets.js`): a hashed world-space lattice of lit triangles
  in each cell's edge colour, not on open / woven / bedrock cells, off on graphics Low; `facets.cjs`. The owner's
  non-square ask stays answered by D-243 / D-247 (square grid, neon edge on the cell edge).
- **M21 candidate: the Gel** (Q-051): pockets of glowing gel in the deep rings. The beam can't cut it; you push through
  (drag on realized velocity, intent untouched), beam range and light shrink inside, it clings a few seconds after.
  Suspended crystals gathered by moving through (the first income not mined), one creature seen only by its ripples
  (a Surge ambush, a Drift tracking puzzle, same reward). Must cost and pay for real, unlike the cut Current Anchor (D-134).
