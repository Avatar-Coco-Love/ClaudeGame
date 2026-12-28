# 06 — Decisions, part 77

Continues `06-Decisions-76.md` (part 76 at 7.4 KB after session 429).

## D-521 — Audit 430: a gate is read on other seeds with `--from`; the Triad's gate runs 32
- D-518 asks for two more sets of seeds before trusting a miss or a pass, and no tool could give them without a scratch copy. `--from=N` (seeds N … N + seeds − 1) is now in `bossrun`, `wanderrun`, `temperrun`, `biomefoe`, `pacerun`;
  `echobot` has `--bases`. A gate the next spec leans on gets it when that spec needs it. `gates.cjs` checks no seed loop in the five still starts at 1.
- **The Triad's gate goes from 8 seeds to 32** (supersedes D-405's 8): the 8 passed while 3 of 32 Drift fights never ended (B-197, the game's fault) and 15 of 96 Surge fights didn't either (the bot's). Same bounds. It costs about 25 s.
- **B-197's fix: the Heart picks its step among the cells it may stand on** (`uphill` / `downhill` take an optional `ok`). Before, one better cell past its leash or ring froze it on the spot. Hunters pass no `ok`: unchanged.
- **The Triad bot** (`triadbot.mjs`): in Surge it leads the Heart toward rock, not to and fro over bare floor, and gives up a crossing it has no path for (it stood still till it died); in Drift it goes round a Heart pressed into an open corner.
- Rejected: `--from` in every tool now (none of the others has missed on a new set so far); letting the Heart out past its leash (its ring keeps the two lairs' fights apart); more seeds for the Crucible and the Gyre (three sets of 8 each pass, ratios 0.95–1.08).
