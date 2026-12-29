# 03 — Open Questions, part 2

Continues `03-Open-Decisions-Register.md` (part 1 at 8 KB after Q-078; same rules: undecided only, settle as D-xxx,
never reuse an ID). Q-079 settled → D-437 (audit 359). Q-080 settled → D-445 (Design 367). Q-083 settled → D-469 (Design 392).

| ID | Question | Context / leaning |
|---|---|---|
| Q-081 | Should a player who never finished a cycle be able to begin a friend's World code (M37 needs a finished world)? | Design 372 (D-450). Leaning **no**: cycle 0 (the Hearth) teaches the base game and never leans; revisit if testers ask to join a friend's world first. Design 376 (D-453): still **no**; an opened link waits in settings until New Cycle (S-110a). Design 382 (D-459): still **no**; M40 says the first world's goal, so the wait is shorter and clear. |
| Q-082 | Should sharing a World code use the phone's share sheet (`navigator.share`) or carry a time to beat in the link? | Design 376 (D-453). Leaning **no** to both: the copied text with the link pastes anywhere, desktop has no share sheet, and a time in the link can't be trusted with no leaderboard; revisit if testers ask. |
| Q-084 | May the Decoy gate (`huntrun --no-echo --decoy --feint`) go from 16 seeds (D-236) to 96, same bounds? | Build 431 (S-121). At 16 it passes on 3 of 6 sets on the old movement and 1 of 6 on the new; on all 96 both pass (0.855, 0.868). Leaning **yes**, as D-518 did for the Echo, Kiln and Temper gates; it costs about 6 × the run, so give it worker threads. Holds the merge of S-121. |
