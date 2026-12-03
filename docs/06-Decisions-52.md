# 06 — Decisions log, part 52

Continues `06-Decisions-51.md` (part 51 at 7.4 KB in audit 274; same rules: supersede, never edit; list rejected
alternatives). D-337 on.

## D-337 — `02` is a handoff note; the per-system index lives in `08-Systems-Reference-4.md` (Audit 274)
- `02` sat at 7117 of its 7168-byte cap for three sessions: every built system added a line to "What's real right now".
  Audit 274 moved that list word for word into `08-Systems-Reference-4.md`; `02` keeps a 3-line summary, save format,
  history pointers, health and the Next step (~1.9 KB). A new or changed system updates its line in `08-…-4` (or a
  later part), never `02`. `docs.cjs`'s 60-line / 7168-byte checks on `02` stay as they are.
- Workflow review (D-138): too much: the same state written twice (a line in `02` and an entry in `08`); too little:
  room in `02` for the handoff itself. Version history's fetches now carry a fill number (B-146): a reply that lands
  after a newer fill started is dropped.
- Rejected: shortening the existing lines in place (loses facts, refills in ~10 sessions); raising the `02` cap
  (the cap is what keeps orientation cheap); splitting `02` into a "-2" part (orientation would read two files).
