# 06 — Decisions, part 81 (D-546 on; earlier: `06-Decisions-80.md`)

## D-546 — Audit 449: settings are one set for all tabs; the store quotes the title (B-215, B-216)
- **A setting changed in one tab is taken by the others at once,** keys and told notes too. The last change of each setting wins, not the last tab. A wipe is not taken: that tab keeps what it shows until it is loaded again. Rejected: joining only as a tab writes, as the Log does (D-534): a setting has no "more", so the older one can't be told.
- **The store listing's Drift line is the title's own sentence,** and `tests/store.cjs` compares them. A changed sentence is searched for in the whole repo, `store/` and the pictures too (`tools/storeshots.cjs`).
- **`docs/02` names the last five sessions,** older ones in `archive/2026-12-20-02-health-history.md`.
- **Whether a towed bolide can be let go goes to Design 452** (Q-062): the bot shows the need, not the best answer.
