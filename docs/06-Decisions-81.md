# 06 — Decisions, part 81 (D-546 on; earlier: `06-Decisions-80.md`)

## D-546 — Audit 449: settings are one set for all tabs; the store quotes the title (B-215, B-216)
- **A setting changed in one tab is taken by the others at once,** keys and told notes too. The last change of each setting wins, not the last tab. A wipe is not taken: that tab keeps what it shows until it is loaded again. Rejected: joining only as a tab writes, as the Log does (D-534): a setting has no "more", so the older one can't be told.
- **The store listing's Drift line is the title's own sentence,** and `tests/store.cjs` compares them. A changed sentence is searched for in the whole repo, `store/` and the pictures too (`tools/storeshots.cjs`).
- **`docs/02` names the last five sessions,** older ones in `archive/2026-12-20-02-health-history.md`.
- **Whether a towed bolide can be let go goes to Design 452** (Q-062): the bot shows the need, not the best answer.

## D-547 — Defend the Nexus as built (S-129, F-19, F-24)
S-129 with `07-…-73`'s corrections, all five ranks in one PR. Settled while building, all measured (`tools/defendrun.mjs`):
- **A raider is in when it touches the ring of pips** (75 px from the middle). Rejected: the Nexus's ring itself (no fight inside it), the core (46 px: a defender at home stops nearly all).
- **The gate is about what the ranks ask, not the spec's band.** A new build holds rank 1 with bare hands (≥ 0.75 of the raiders stopped; measured 0.96), not rank 2 (≤ 0.5; 0.28), and does with two Wards (≥ 0.9; 0.97 and 0.94 on two sets of seeds); a top build with four Wards holds rank 5 (≥ 0.9; 1.00). The spec wanted rank 1 at 0.6–0.9: its bot aimed worse; a first try that goes well is no fault, and the Ward's worth (F-24) shows at rank 2.
- **A held rank can be chosen again,** so a player stuck at 3 still earns at 2. Rejected: always the next one.
- **The next wave comes when the last raider of this one is gone.** 40–65 s in all.
- **A raider cuts any cell on its way,** ore a Geode put there too (it falls as loot); stuck 5 s, it gives up and its piece goes back.
- **It starts a Wake's quiet:** an aurora under way ends, Motes and a Burrower leave, the music takes the Wake's pulse. Rejected: letting an aurora go on (one rule, `held`).
- **Why the button is off stands under the ranks,** not on it: it is a sentence, and the button keeps its place.
- **Ward and Volley in calm Drift** say "Defend the Nexus, or turn on Thieves there"; the Lure keeps its line: raiders don't follow a Decoy.
- Save format 53: `defend: { held, at }`. A New Cycle starts without ranks, as with everything built.

## D-548 — ≡ opens the pause menu, as built (S-132, Q-088)
S-132 as specced: ≡ is Esc in play, opening saves, the phone's back is unchanged. Settled while building:
- **"Your world is saved" shows only when it is.** If the save failed (storage full) the line is hidden, as in the tutorial. Rejected: always showing it, as before.
- **A second tap where ≡ was does nothing for 0.4 s.** At 568 × 320 it lands on Resume, elsewhere on the backdrop: a double tap closed the menu it had just opened. Rejected: a pause on the whole menu (it swallows a quick, meant Resume).
- **If another tab has written the slot,** the save leads to the title (B-209) and no menu opens over it.
- **The Guide's row is shorter than the spec's:** that was 4 lines at 320 × 568, and `grow.cjs` allows 3. It leaves out Resume and Guide, which the menu shows.
- **Tests reach the title by `quitToTitle(page)`** (`pinworld.cjs`), never by a bare `#menu-btn` click.
