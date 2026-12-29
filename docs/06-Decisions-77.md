# 06 — Decisions, part 77

Continues `06-Decisions-76.md` (part 76 at 7.4 KB after session 429).

## D-521 — Audit 430: a gate is read on other seeds with `--from`; the Triad's gate runs 32
- D-518 asks for two more sets of seeds before trusting a miss or a pass, and no tool could give them without a scratch copy. `--from=N` (seeds N … N + seeds − 1) is now in `bossrun`, `wanderrun`, `temperrun`, `biomefoe`, `pacerun`;
  `echobot` has `--bases`. A gate the next spec leans on gets it when that spec needs it. `gates.cjs` checks no seed loop in the five still starts at 1.
- **The Triad's gate goes from 8 seeds to 32** (supersedes D-405's 8): the 8 passed while 3 of 32 Drift fights never ended (B-197, the game's fault) and 15 of 96 Surge fights didn't either (the bot's). Same bounds. It costs about 25 s.
- **B-197's fix: the Heart picks its step among the cells it may stand on** (`uphill` / `downhill` take an optional `ok`). Before, one better cell past its leash or ring froze it on the spot. Hunters pass no `ok`: unchanged.
- **The Triad bot** (`triadbot.mjs`): in Surge it leads the Heart toward rock, not to and fro over bare floor, and gives up a crossing it has no path for (it stood still till it died); in Drift it goes round a Heart pressed into an open corner.
- Rejected: `--from` in every tool now (none of the others has missed on a new set so far); letting the Heart out past its leash (its ring keeps the two lairs' fights apart); more seeds for the Crucible and the Gyre (three sets of 8 each pass, ratios 0.95–1.08).

## D-522 — S-121 as built: the turn reads what is held; two bots fly like players; their gates run 72 and 64 seeds
- **The slide** is the spec's prototype. "While mining" = the beam is held (`intent.fire`): reach 0.55 cell, else 1. Reading the beam's target instead was rejected: the reach would jump the moment a cell breaks.
- **The gifts lost behind a Wanderer were never the ship's.** Each visit's end is logged now (`how`, with `--v`): all 67 lost of 864 (30 old, 37 new) went to the bot's own beam, crossing the star while it shot at a foe or dug; none of them
  was out of reach for more than 1.3 s. A beam sends the star off by design and the Log says so, so the bot holds its fire while its aim would cross it: 431 and 429 gifts of 432.
- **A visit that never comes** fails the gate, unless its ring was dug out before the visit was due (seed 42's Hearth: 146 cells): then it has no visit and no mining to weigh, stays out of pay and band, and still counts as a gift missed.
- **The Antipode's bot walks off** after 60 s in which it did no damage (every rock its spots mirror into is bored through), until the boss is at rest and whole, then comes back in: a player's way out. "All down" stays asked of every run, and
  the walk's minutes count. It happened in 1 of 128 fights on the old movement and 3 of 128 on the new.
- **Seeds:** `wanderrun` 24 → 72, `bossrun --boss=anti` 8 → 64. Same bounds, proved on the old movement first: gifts 431 of 432, pay 1.191, band 1.080; Antipode 128 of 128 down, Surge ÷ Drift 1.012. New: 429, 1.185, 1.046; 128 of 128, 0.966.
- Rejected: leaving visits lost to the bot's beam in (it measures the bot's aim); dropping the stuck fights from the count; moving `WANDER_PAY` here (it passes on three sets, `04-Roadmap-12.md`).
