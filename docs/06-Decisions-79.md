# 06 — Decisions, part 79 (D-534 on; earlier: `06-Decisions-78.md`)

## D-534 — Audit 439: one world runs in one tab
- **The tab that started a world last has it.** Any other tab running it stops: title, a line that says why, nothing saved. Supersedes D-530's "Two tabs on one slot: the last to save wins, as before": the last to save was often the older tab, closed last.
- **How a tab knows:** its slot no longer holds the text it last wrote there (`slots.taken()`). Looked at before every save, on the browser's `storage` event, and on `pageshow`. No lock, no clock, no new key.
- **Nothing is lost by stopping:** a hidden tab has saved already; two windows side by side lose at most the older one's last 10 s.
- **A slot deleted or replaced in another tab** stops this one too; before, its next autosave brought the old world back.
- **The Log is joined, not overwritten:** met, told and done from both, the higher count of the two (B-211). A count can come out low, a kind is never lost.
- Rejected: asking which of the two to keep (the older one is never the answer, and nobody can tell from a card); a lock held while a world runs (a crashed tab would keep it shut); saving under a second key (which would be the world then?).
- **A held key is one press** (B-210): a repeat never closes a layer or starts an action; movement and the beam still take it.
