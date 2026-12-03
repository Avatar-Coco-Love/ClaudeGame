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

## D-305 — Design 252: a grown world's edge shows on the map, the toast fires on the grow (S-93b refined; Q-063 no)
- Play-test (seed 77 grown, 800×600 and 360×640): no wall at the old edge, Deep inside, Shoal rock beyond, as specced;
  but neither the view nor the map said where the old world ended. The fix is the map outline + legend row (S-93b).
- The S-93b toast fires on the grow itself, not on a saved first load: no `grownSeen`, no format bump for one toast.
- Measured over 40 grown seeds: the band outside the square is Shoal 82 % / Kiln 18 % (corners); the ring toast
  already names the Kiln, so no extra warning. Q-063 closed **no**: the corners stay Deep (one rule, explored ground
  never toughens; 5 531 corner cells a world, half open already).
- S-92a in a grown world places bolides with `framed()` and shifts them in `growSave` (frame is the one rule, D-302).
- Rejected: a saved `grownSeen` flag; the outline on the minimap (noise at 1 px); a ground line in the world; a Kiln
  warning toast; re-ringing corners as Shoal (Q-063).

## D-306 — S-93b as built: the edge noted only when its line crosses the window; the Guide line keeps "there"
- `drawOldEdge` (`hud.js`, big map only) strokes the old square and notes 'edge' unless the window misses the square or
  sits wholly inside it (a zoomed view deep inside shows no line, so no legend row): the legend lists only what's drawn.
- Guide Menu line measured at 320 px: the old line is 2 lines, the new one 3 with or without "there" (one line can't
  hold it), so the spec's fallback buys nothing: the full sentence stays; the check is ≤ 3 lines, no overflow.
- Toast via `setupGrow`'s `toast` (after `start()`, which clears a world's toasts), 5 s, the ring toast's tier.
- Perf `grown` (seed 77, d 78 east, `VP=phone`, 12 s): median 1.00× `far`, mean 41.9 vs 42.5 ms.
- Rejected: noting 'edge' whenever the world is grown (a legend row for a line not on screen); a shorter Guide line
  that drops "Settings" (the card names the title's buttons).

## D-307 — Audit 254: a world starts only once it is drawn (B-141); the grow sweep found nothing else
- `main.js` `start()` builds the new Game into a local, attaches the renderer, and only then sets `game`; if `attach`
  throws, the renderer goes back to the old game and the error rises to the caller (Grow's note says it couldn't grow).
  Before, a throw after `new Game` left the grown world as `game`, so page hide / pagehide saved it over the 160 save.
- `grow.cjs` +1 check (stubs one `renderer.attach` throw, fires `pagehide`): fails on v1.19.194 (stored save replaced).
- D-304 / D-305 / D-306 re-read against `grow.js`, `growui.js`, `hud.js` `drawOldEdge`, `perf.cjs grown`: they match.
- Rule (workflow review): a "kept as it was" claim gets a check per step that can throw, not only the first.
- Rejected: restoring `game` in `growui.js` (it doesn't own `game`; New World / Continue / New Cycle share `start`);
  setting `game` to null on a throw (the title loses its live backdrop and the frame loop needs a game).

## D-308 — S-92a Bolides as specced; tries 1000, numbers in `config-2.js`, the grow check stops pinning "last step"
- Built per `07-…-33` + the grow note (`07-…-34`): sites via `framed()` before the gel carve, `bolides` in `SHIFTED`,
  `bolideSkip` in `FREE`; format 37 with an upgrade step (old saves skip a site whose 5×5 they saw).
- `BOLIDE_TRIES` 1000, not 200: at 200 the narrow Veil band (16 cells after the 4-cell inset) left ~1 % of worlds a
  bolide short (150 seeds × 2 sizes); at 1000, 1 in 1 200 (seed 4242 at 256 has 3, handled: counts are not assumed).
- Spring `BOLIDE_K` 220, `BOLIDE_DAMP` 30 (critical): lag ≈ 2v/√K = 43 px at the top Overdrive speed × 0.8, inside
  the 48 px slack before taut, so a free tow never snags. Taut: the core is moved back to 3 cells and loses its speed away.
- `config.js` is 586 lines: the Bolide block starts `config-2.js` (as the spec allowed). `grow.cjs` asserted the frame step
  was the last STEPS entry (a pin, D-221); now it only must exist.
- Rejected: drawing a placeholder look now (S-92b owns the look and its colour checks); a shared stream for all sites (one
  site's tries would move the next); the core colliding with the bolide (the spec has it pass over).

## D-309 — This conversation runs 6 PRs (owner's ask), not the usual 3 (D-095)
- The owner asked for 6 PRs in one conversation; each goes to a fresh subagent, so the per-builder cap still holds.
- Rejected: stopping at 3 (the ask was explicit and each PR is built by its own fresh context).
