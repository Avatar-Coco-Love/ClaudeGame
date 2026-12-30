# 03 — Open Questions, part 2

Continues `03-Open-Decisions-Register.md` (part 1 at 8 KB after Q-078; same rules: undecided only, settle as D-xxx,
never reuse an ID). Q-079 settled → D-437 (audit 359). Q-080 settled → D-445 (Design 367). Q-083 settled → D-469 (Design 392). Q-084 settled → D-523 (Build 431, the owner).
Q-085, Q-086, Q-088, Q-089, Q-090 settled → D-538 (the owner, after Design 442).

| ID | Question | Context / leaning |
|---|---|---|
| Q-081 | Should a player who never finished a cycle be able to begin a friend's World code (M37 needs a finished world)? | Design 372 (D-450). Leaning **no**: cycle 0 (the Hearth) teaches the base game and never leans; revisit if testers ask to join a friend's world first. Design 376 (D-453): still **no**; an opened link waits in settings until New Cycle (S-110a). Design 382 (D-459): still **no**; M40 says the first world's goal, so the wait is shorter and clear. |
| Q-082 | Should sharing a World code use the phone's share sheet (`navigator.share`) or carry a time to beat in the link? | Design 376 (D-453). Leaning **no** to both: the copied text with the link pastes anywhere, desktop has no share sheet, and a time in the link can't be trusted with no leaderboard; revisit if testers ask. |
| Q-087 | Are the plain words for the 14 finds without approved ones right (`07-Build-Specs-69.md`, the table)? | Design 437. The owner approved the style and ten samples (D-528), and asked to see texts first. Leaning **yes, build them**: same rule, and a word is cheap to change after. Show him the table when he is present; since 441 also the creatures' texts (`CREATURES` in `finds.js`, D-536). |
