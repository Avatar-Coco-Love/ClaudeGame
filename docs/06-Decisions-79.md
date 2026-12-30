# 06 — Decisions, part 79 (D-534 on; earlier: `06-Decisions-78.md`)

## D-534 — Audit 439: one world runs in one tab
- **The tab that started a world last has it.** Any other tab running it stops: title, a line that says why, nothing saved. Supersedes D-530's "Two tabs on one slot: the last to save wins, as before": the last to save was often the older tab, closed last.
- **How a tab knows:** its slot no longer holds the text it last wrote there (`slots.taken()`). Looked at before every save, on the browser's `storage` event, and on `pageshow`. No lock, no clock, no new key.
- **Nothing is lost by stopping:** a hidden tab has saved already; two windows side by side lose at most the older one's last 10 s.
- **A slot deleted or replaced in another tab** stops this one too; before, its next autosave brought the old world back.
- **The Log is joined, not overwritten:** met, told and done from both, the higher count of the two (B-211). A count can come out low, a kind is never lost.
- Rejected: asking which of the two to keep (the older one is never the answer, and nobody can tell from a card); a lock held while a world runs (a crashed tab would keep it shut); saving under a second key (which would be the world then?).
- **A held key is one press** (B-210): a repeat never closes a layer or starts an action; movement and the beam still take it.

## D-535 — Build 440: ▤ and the fuller Log (S-124 built)
- **One text for a find's card and its row** (`finds.js`); `LOG`'s `line` is gone. ≤ 45 words an entry, no row over 240 px at 320 × 568 Large (ends D-480; the check moved with it).
- **Reading counts as told, by any door:** opening the Log from the pause menu or the title marks every met kind told, so its card doesn't come after. The words were there to read; a card after that only stops the game twice.
- **In play the Log closes to the game with no button focused:** a focused ▤ would take the next Enter, which is the Core Matrix's.
- **The weather's row speaks for one mode,** the running world's or the picked slot's, as its card does. It said both before.
- **The world waits under a Log opened from the Core Matrix too** (the Feats heading); the Matrix alone still doesn't stop it.
- Rejected: a number on ▤ (a dot is enough; a count asks to be cleared); telling a row only as it scrolls into view (the dot would stay after a look, with nothing said about why).

## D-536 — Build 441: the creatures in the Log (S-125 built)
- **Met only.** Seven rows under **Creatures**; one counts as met while alive, not fading, in the core's light. No kill count, no card, no toast, and "of 19" stays the finds': nothing asks a Drift player to hunt.
- **One field, `foes`:** 1 = met, 2 = its words were read. An old Log and the fill from an old save have met none (creatures are never saved, so there is nothing true to fill from).
- **A Burrower is met only where it is drawn** (surfaced or on open floor), not under rock.
- **Each creature has two texts, one a mode,** and shows the running world's. Glitch and Spitter in Drift say they live only in Surge.
- **Corrected against the code:** "It digs under you" (the spec's draft) is now "digs up to you": it surfaces up to 2 cells off, and moving 2 cells dodges it. A Pincer's partner runs when one is shot.
- **The Feint's name is lighter than its body:** its violet is 3.5 : 1 on the sheet, too dark for text.
- Rejected: a card or a pulse (S-125's own reason: a foe near is what holds a card back); naming the unmet ones; a line "Met 3 of 7" (one more number to fill up).

## D-537 — Design 442: what the measuring settled for Arc, dim ore, Thieves and Defend (S-126 … S-130)
Ours to settle, and settled; the owner's own questions stay open as Q-085, Q-086, Q-089, Q-090.
- **Arc:** the rock penalty goes, as the owner chose, but it is worth nearly nothing in play (86.0 against 85.8 on a mid build); a jumped cell must show its crack, and Arc's upgrades carry the gain. Jumps stay a share of the beam.
- **Dim ore** goes by the rock between it and open floor (0, 1, 2 or more cells), not by distance from the core; the five ores only; the map dims with it. The Scanner's marks last 15 s, not 6.
- **Thieves is off in every Drift world, old ones too,** until switched on: that is what D-526 asked for. The thieves cost 30 % of a trip past the Deep and paid nothing; switched on, beating one pays.
- **Surge is paid the same past the Deep.** Calm Drift would else earn a third more than Surge there (pillar 2). So the measure is new: calm = 1.00, Thieves and Surge both about that.
- **Defend's raiders come by the player's own tunnels** and have one face in both modes (D-152); Wards are what makes a higher rank possible, so a Ward has a use in Drift (F-24).
- Rejected: calm Drift earning less (a price on calm); the thieves simply off with nothing in their place (Surge falls behind); raiders that dig their own lanes as in a Wake (it would carve up the Hearth each time); raiders that hurt Wards or the bank.

## D-538 — The owner's answers after Design 442 (settles Q-085, Q-086, Q-088, Q-089, Q-090)
The owner, in chat (2026-12-30): "I like all your recommendations, record them." So, each as recommended:
- **Q-089, a lost defence costs only the prize:** the Nexus sets out a pot of ore, raiders carry pieces of it away, what is left is the player's. S-129 is free to build. Rejected: a stake from the bank, double or lose; a fixed reward.
- **Q-086, Arc's own upgrades add more jumps and harder ones:** fully bought about 25 % faster than the plain beam. S-126 ships its Power row. Rejected: more jumps only (about 11 %); much stronger (about 45 %: no other beam worth using).
- **Q-090, a goal gives looks for your core:** colours and a trail, never power (D-062). S-130 is free; its detail comes first. Not picked: looks for the Nexus; a badge.
- **Q-085, Long night comes after Thieves:** less light, ore pays more, both modes. An idea, not measured: it needs a spec. Not picked: Heavy load; Wild sky.
- **Q-088, ≡ in play opens the pause menu** (Resume, Settings, Guide, Log, Quit), not the title. Its own PR.
- **Q-087 stays open:** the texts of the finds and creatures had no recommendation in that message and the owner had not been shown them. It holds nothing.

## D-539 — The texts of the 14 finds and seven creatures are approved, with three changes (settles Q-087)
The owner was shown every text as the game has it (2026-12-30) and said: "Keep the rest and make those three changes, record it." This closes what D-538 left open. **Not built yet:** goes with Build 443 (`finds.js`).
- **Locked vault:** each ring shows only its own rule, and "current" (Shoal) and "flare" (Kiln) are explained in the text. The two are one find (`lock`), so the text needs the vault's kind, as the weather's needs the mode; the Log too. Check the new words against `lock.js`.
- **The Triad:** it starts "A boss in three parts, called Nodes, with a Heart." The rest stays.
- **Glitch and Spitter in Drift:** drop "In Drift there are none."; "It lives only in Surge." says it.
- All the others stand word for word, like the ten of D-528, and so do the new first sentences of the Knot and the Spire. A tuned number still changes its own text.
