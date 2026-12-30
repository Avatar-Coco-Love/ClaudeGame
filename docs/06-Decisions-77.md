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

## D-523 — Q-084 settled (the owner's yes): the Decoy gate reads 96 seeds, same bounds
- `huntrun --no-echo --decoy --seeds=96 --threads=4`, supersedes D-236's 16 for this verdict only. S-121 missed it at 16 (0.723); on 16 the old movement passes 3 of 6 sets, on 48 one of two. On 96: old 0.855, new 0.859 (0.8–1.25), savings
  42 and 49 % (≥ 25 %), what is left 4.6 and 4.0 % (> 0). Readings: `04-Roadmap-12.md`.
- **A run of its own:** the 16-seed `--decoy --feint` run stays for the Feint's verdict and the check that Decoy runs change no other row, so no other gate moved.
- **`huntrun --threads=n`:** the runs are dealt to worker threads; `tracer.cjs` checks that three threads print what one prints, to the last digit. 5 min on 4 cores instead of 18.
- Rejected: the Feint's run at 96 too (another gate, not asked for, twice the time); retuning the Decoy (nothing is off once it is read on enough seeds); a wider band; merging S-121 with the miss.

## D-524 — Design 432: the map opens on what you have explored (S-122)
- The explored box + 8 cells a side, 64 to 160 cells; from 160 on, today's view. ⌖ goes back to it, zooming out still reaches 160. Supersedes D-254's "opens at 160" (zoom range, taps and "reset on open" stand).
- **When the Spire rings are out of the picture, the map says it:** "Spires: 64–74 cells out". Distance, never direction (D-459 stands).
- A leaning world still opens at 160: its map shows unseen sites (D-422).
- S-122 goes before S-120b: a new player meets the map in the first minute, the Burrower hours later. Spec and rejected ways: `07-Build-Specs-68.md`.

## D-525 — Design 432: the Burrower comes every 16–24 s; Temper is read on 288 seeds
- S-120b's numbers from Design 427 miss the Kiln gate by 0.001 on today's movement (Drift 0.951). Lunge 28, bite 1 and a plain drop stay; `BURROW_EVERY_S` goes from 20–30 s to 16–24 s: 0.937 / 0.933 and 0.942 / 0.936 on two sets of 96. Amends D-518.
- **Temper on 96 seeds is still a coin toss** (shipped: 0.741, 0.930, 0.941), so D-518's 96 becomes 288, pooled, same bounds: 0.859 as shipped, 0.820 with the new Burrower.
- Rejected: bite 2 (the modes part by 0.053 and 0.065); 7 hp (Drift 0.952, Surge pays alone); reading the Kiln on 192 seeds so 0.951 averages to 0.948 (more seeds to clear an edge, not to read it better).

## D-526 — Session 433: the owner's answers to round 2 of the players' feedback
- **Drift is calm; the excitement is what you start:** a Defend the Nexus event, in both modes, and optional world modifiers that can be changed at any time (the thieves would be one), each giving more than a changed world. Shape: Q-085. Until then nothing new steals in Drift.
- **Ore deeper in rock is drawn dim;** the Scanner shows it all. **Switching a world's mode stays** (pillar 2) and is made clear. **Three save slots,** any mode.
- **Meta progression:** New Cycles, feats and records shown sooner, plus goals with rewards. **Arc:** no rock penalty and its own upgrades; whether its power follows the beam: Q-086.
- **Explaining:** a first-find card, a Log button in play, texts in plain words (samples to be approved first).
- The list (F-1…F-28): `04-Roadmap-13.md`; order and samples: `04-Roadmap-14.md`. It goes before S-122 and S-120b.
- Rejected by the owner: no enemies and nothing in their place; ore hidden fully; a mode locked per world; carry-over unlocks; a daily challenge; more or stronger Arc jumps; a cheaper Arc; a help line at each puzzle.

## D-527 — The owner is asked by multiple choice
- Open questions go to the owner as a choice with a recommended option, room for their own words, and several picks where more than one can hold (owner's ask). In `CLAUDE.md`.
