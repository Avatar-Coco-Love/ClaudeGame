# 09 — Implementation Log, part 58

Continues `09-Implementation-Log-57.md` (part 57 at 7 KB after session 441). Newest at the end.

## Session 442 — Design: Arc, dim ore, Thieves, Defend the Nexus, goals (v1.40.383, D-537)
- No gameplay code. Specs S-126, S-127 (`07-…-71`), S-128 … S-130 (`-72`). New questions Q-089, Q-090; Q-085 and Q-086 rewritten as choices ready to ask. The owner wasn't asked in this session: nothing of theirs is recorded as settled.
- **Prototyped on a scratch copy:** Arc's numbers (24 seeds × 3 builds × 14 variants), creatures on and off in both modes, a bounty in two sizes, dim ore in `paintChunk`, and a whole defence (field from the Nexus, waves, a pot, a defender with a slow, unsteady aim) over mined worlds.
- **Found:** Drift past the Deep loses 28–30 % of its time to thieves, first theft after 24 s: more than the players said, and more than `biomefoe` shows (top build, one creature, a Relay beside it).
- **Found:** Surge out there earns 0.74 of a world with no creatures. As long as Drift lost as much, the two were even; a calm Drift alone would break pillar 2. Paying for beaten creatures brings both back to about 1.
- **Found:** removing Arc's rock penalty, what the players would ask for, changes nothing they could notice. Its jumps are the gain, and they are never drawn as damage.
- **Found:** the map draws all explored ore in full colour: dim rock alone would have been given away by it.
- A perfect aim made Defend look too easy (rank 1 held with no loss); with a quarter second of delay and a swaying aim it holds 75 %, and two Wards decide the higher ranks.
- `huntrun --rings=deep,shoal,kiln --seeds=16` prints "cost FAIL" today (Drift ÷ Surge 1.56 pooled): a report outside smoke's own rows; S-128 replaces what it measures.
- Viewed at 390 × 844: ore now, dim, and pinged; the Nexus tab (963 px of content in 810: two rows more will scroll).
