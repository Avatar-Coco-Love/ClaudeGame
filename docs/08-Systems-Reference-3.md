# 08 — Systems Reference, part 3

Continues `08-Systems-Reference-2.md` (part 2 neared the 8 KB cap; same rules: moved word for word from `02`, one entry
per system; update it here when the system changes). Started in Design 208 for `02` headroom.

## Hunters (M17–M19; moved from `02` in Design 208)
- M17 hunters in `game.hunters`: Tracer (S-72, `hunter.js`, `flow.js`), Pincer pair (S-73a/b, `pincer.js`), Feint (S-78a…d, D-226…D-234, `feint.js`: read, lunge, first-sight toast, map mark, kill bound; slot 'alt', a lured one still reads: S-78b2b, D-236 / D-239); Drift touch takes 24 ◆-worth, Surge kills pay no loot (S-74b1, D-201); `huntrun.mjs` gate pooled over the rings + hull debt (S-74b2a, D-203); damage tier step capped at `HUNTER_TIER_MAX` 1, take 34 (D-236), Surge kill 2 ◆ (S-74b2b1, D-205); a killed thief drops back `TRACER_RETURN` 0.85; full gate (band, floor, Drift ≤ 18 %) in smoke (S-74b2b2, D-206); Echo: same `coreField` (D-198).

## Feats (S-66; moved from `02` in Build 223)
- Feats (S-66a/b, D-216/217, `feats.js`): Nexus tab list, toast once, ending row; 160 = 4. S-67 (D-222): Charted per size, `featrun.mjs`. S-68 (D-223): a dot per feat on the outer Nexus ring.

## Gel beads (S-87b, D-273)
- `gel.js`: 6 beads a pocket (seeded spots), touch → 1 ▲ into cargo with room; 1 regrows / 120 s of play (≤ 0.1 s a frame); saved `gel: [[count, timer], …]` (format 31).

## The Ripple (S-87c, D-274)
- `ripple.js`: one a pocket under the gel (rings only). Surge: tell 0.6 s → lunge 16 → surfaced 2.5 s, hp 5, beamable. Drift: flees to the far cell, surfaces 1.5 s, touch tags. Either: pocket full + 3 ▲, gone 300 s of play; saved as the third `gel` number (format 32).
