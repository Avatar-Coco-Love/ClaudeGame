# 06 — Decisions log, part 58

Continues `06-Decisions-57.md` (part 57 at 6.6 KB after D-376; Design 312's entries would pass 8 KB; same rules:
supersede, never edit; list rejected alternatives). D-377 on.

## D-377 — M30 is the Ledger: every finished cycle records its leaning, and the New Cycle card reads it back (Design 312, `07-Build-Specs-44.md`)
- Why now: M29 gave each New Cycle a pick, but nothing tells the player what a pick has meant before: the only cycle
  memory is one "best" time. A record per leaning gives the pick a reason that is not power (D-062) and closes M29's
  loop (pick → play → finish → recorded → read on the next pick) with no new site kind.
- Pillars: 2 (both modes' Spire counts on every row, neither ranked; the same Ledger in Drift and Surge), 4 (one
  small loop on records that exist; no new world system), 5 (intent: the leaning picked; realized: the finish
  recorded with its time). Replaces: the single "best" line as the only memory of past cycles.
- Play-test (Design 312, all four leanings via the chooser; node probe 16 seeds × 160 / 256): no bugs. A leaning is
  felt from ring 1 (its sites double there) but its nearest site is no closer to home than in a plain world (28–32
  vs 29–35 cells): kept, since moving one in would change ring 1's fair spacing that every gate measured. Offers are
  fair (each leaning 49–51 % of 4 000 seeds). Bolide / Seep marks wait to be seen in leaning worlds too: kept (D-305).
- Rejected: a reward for a leaning's first finish (carried power, D-062); biasing the offer toward unfinished
  leanings (the seeded offer stays plain and fair; Q-072); a doubled family's first site moved next to home (above);
  an online board (no server, Q-068); per-leaning feats (feats stay six world goals, D-180); a seventh site kind
  (the longer list M29 avoided); deleting ledger rows (a record a player edits is not a record).

## D-378 — M30 order: S-101a → b → c; v1.24 at c (Design 312)
- a records and shows on the ending card (usable alone: a finish says its leaning and best); b puts the Ledger on the
  chooser's existing small line (no new line, D-375's fit holds); c adds the Cycles sheet from the title. No gate:
  nothing pays or places differently. Save format + 1 in a (old entries Plain; the save's own ended cycle keeps its
  leaning). M27's e / f / g2 still wait on Q-067 / Q-068 and go first once answered (D-355).
- Rejected: the sheet first (an empty list until a finish records leanings); one PR for all three (D-063).
