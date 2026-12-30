# 03 — Open Questions, part 2

Continues `03-Open-Decisions-Register.md` (part 1 at 8 KB after Q-078; same rules: undecided only, settle as D-xxx,
never reuse an ID). Q-079 settled → D-437 (audit 359). Q-080 settled → D-445 (Design 367). Q-083 settled → D-469 (Design 392). Q-084 settled → D-523 (Build 431, the owner).

| ID | Question | Context / leaning |
|---|---|---|
| Q-081 | Should a player who never finished a cycle be able to begin a friend's World code (M37 needs a finished world)? | Design 372 (D-450). Leaning **no**: cycle 0 (the Hearth) teaches the base game and never leans; revisit if testers ask to join a friend's world first. Design 376 (D-453): still **no**; an opened link waits in settings until New Cycle (S-110a). Design 382 (D-459): still **no**; M40 says the first world's goal, so the wait is shorter and clear. |
| Q-082 | Should sharing a World code use the phone's share sheet (`navigator.share`) or carry a time to beat in the link? | Design 376 (D-453). Leaning **no** to both: the copied text with the link pastes anywhere, desktop has no share sheet, and a time in the link can't be trusted with no leaderboard; revisit if testers ask. |
| Q-085 | Drift's world modifiers and Defend the Nexus: which modifiers, what does each give and cost, where are they switched, and do they exist in Surge too? | Session 433 (D-526, F-3, F-19, F-24). The owner: changeable at any time, "more than just changes in the world", good or bad. Leaning: switched at the Nexus, each pairs a risk with a reward, thieves first; the defense is started by the player in both modes. For the design session. |
| Q-086 | Should Arc's power follow the beam's stats (each Beam upgrade also lifts its jumps) beside its own upgrades? | Session 433 (D-526, F-21). The owner wonders. Today a jump already deals 0.5 × the ray's dps, so it grows with the beam but never looks it. Leaning **yes**: the beam sets the strength, Arc's upgrades add jumps and reach. Measure first. |
| Q-087 | Are the plain words for the 14 finds without approved ones right (`07-Build-Specs-69.md`, the table)? | Design 437. The owner approved the style and ten samples (D-528), and asked to see texts first. Leaning **yes, build them**: same rule, and a word is cheap to change after. Show him the table when he is present. |
| Q-088 | Should ≡ in play open the pause menu (Resume, Settings, Guide, Log, Quit) instead of going to the title? | Design 437 (D-532). A phone has no other way to Settings or a pause. Leaning **yes**, as its own PR: one more tap to the title, but nothing ends by a slip. |
