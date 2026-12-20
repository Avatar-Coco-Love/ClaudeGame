# 03 — Open Questions, part 2

Continues `03-Open-Decisions-Register.md` (part 1 at 8 KB after Q-078; same rules: undecided only, settle as D-xxx,
never reuse an ID). Q-079 settled → D-437 (audit 359). Q-080 settled → D-445 (Design 367).

| ID | Question | Context / leaning |
|---|---|---|
| Q-081 | Should a player who never finished a cycle be able to begin a friend's World code (M37 needs a finished world)? | Design 372 (D-450). Leaning **no**: cycle 0 (the Hearth) teaches the base game and never leans; revisit if testers ask to join a friend's world first. Design 376 (D-453): still **no**; an opened link waits in settings until New Cycle (S-110a). Design 382 (D-459): still **no**; M40 says the first world's goal, so the wait is shorter and clear. |
| Q-082 | Should sharing a World code use the phone's share sheet (`navigator.share`) or carry a time to beat in the link? | Design 376 (D-453). Leaning **no** to both: the copied text with the link pastes anywhere, desktop has no share sheet, and a time in the link can't be trusted with no leaderboard; revisit if testers ask. |
| Q-083 | Owner (session 390, chat): "I'd love to see this game on the Play Store. I want people to absolutely love it, for it to be fun, engaging, relaxing, challenging, rewarding." What does the next stretch after M41 serve first? | For Design 392: play a fresh world end to end on a phone and score each of the five words; weigh Play launch (Q-067 owner steps, M35 prep done) against the weakest word. Leaning: launch steps first (D-427), then the weakest-scored word as M42. |
