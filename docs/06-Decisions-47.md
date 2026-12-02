# 06 — Decisions log, part 47

Continues `06-Decisions-46.md` (part 46 neared the 8 KB cap at D-302; same rules: supersede, never edit; list rejected
alternatives). D-303 on.

## D-303 — Audit 250: a seep's flood loads without its spring; an Anomaly in a seep's 3×3 stays a watch
- B-140: a flood saved while a Weave sealed its spring (Weaves are never saved) has no spring first, and `loadSeeps`
  dropped every flood not led by its spring, so a reload drained it and the spring refilled from nothing (a fresh BFS
  shape, not the carved one). Now any saved cell still open loads in order; the spring loads only in front, and
  `updateSeeps` puts it back in front once open (D-296's "a woven spring stops the flow until it opens" holds).
- Measured: Anomaly sites are not in `seepTaken`. Over 200 seeds × both sizes, 34 of 2400 springs (29 worlds) have an
  Anomaly in their 3×3, one on the spring itself (256/1211607): that hexagram reads open through the ring wall until it
  is carved. Kept as a Debt watch: no wrong pay, and the ring case already behaves (rock until mined).
- Workflow (D-138): a placement test for a new seed-only site lists every other site list it clears, Anomalies included
  (vaults, Spires, Anomalies, gel, chords, seeps, lairs, vents), or says why one is free to overlap (S-92 Bolide next).
- Rejected: adding Anomalies to `seepTaken` now (moves 34 springs; format-35 floods would land on other sites, needs a
  save step for a one-in-400 look); dropping a seep whose spring holds an Anomaly (a world with 5); saving Weaves.

## D-304 — S-93a as built: one site source per world, the failure in the title note
- `World.allVaults` (every vault, skipped or not) and `freeSpires(world)` (`grow.js`: the save-less Spire choice, a
  grown world's being its frame's, shifted) are what anomaly / vent / boss / lock / chord / seep read, so a frame can't
  be forgotten (D-302). Gel sites still take seed + size (their own `vaultSites`, equal to `allVaults` there).
- An outer vault in a grown world is refused when its 7×7 plus 2 cells touches the old square (200 / 200 seeds place 4).
- A failed grow writes "This world couldn't grow. It is kept as it was." into the world note: the title has no toast
  slot (the HUD's is hidden there). `saneSave`: a missing `frame` reads 0; any other value but 160-in-256 is no save.
- Rejected: a toast on the title (hidden layer); passing `frame` to every site helper (eight signatures, easy to miss);
  re-drawing the 256 world's own inner list (gel / chords / seeps differ in 12–36 % of seeds, D-302).
