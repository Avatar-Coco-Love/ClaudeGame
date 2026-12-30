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
