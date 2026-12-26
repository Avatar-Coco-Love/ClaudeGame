# 06 — Decisions, part 73

Continues `06-Decisions-72.md` (part 72 full after D-488). Same rules: supersede, never silently edit.

## D-489 — S-118a1 old works as built: what the spec left open
- **Clear of a Spire's stamp and its four Wake lanes (+ 2 cells), not a round 14 / `SPIRE_HALF` + 14 cells** (supersedes part 62): the same rule as the
  seams', and it is what the distance was for. 3 draws a try, 1,200 tries: **4 halls in 480 of 480 worlds** (80 seeds, 160 and 256, plain and
  two leanings), ≤ 7 ms. 400 tries left 1 world in 64 with three.
- **Sleeping posts glow a little once seen** (1.8 cells of light), the machine doesn't: from the gap both posts read, the lane between them is dark.
- **An awake work's lane is lit but still, without the running sparks:** sparks mean "fast", and it isn't until S-118a2 makes it a source.
- **It wakes in the core's step, not in the road rebuild:** a rebuild can also come from drawing. Pay and state change together, so a save never holds one alone.
- **Older bot gates run without works** (`runBot` `work: 'off'`, `clearWorks`), as with seams; `workrun` (S-118a2) will ask for them.
- No legend row (D-367): the Log's row carries ⋈.
- Rejected: hiding "Joined. Lead the light to the Nexus to use it" when that join also wakes a work: it is true, and said once a world.

## D-490 — Audit 409: a motion that starts with an event runs on that event's clock
- **The page's running time (`r.time`) is only ever multiplied by a constant.** Times anything that grows or eases, it spins faster the longer the page has been open (B-185).
  A test of drawn motion starts with the page an hour old.
- **The Tutorial's arena switches off every old work** (as it voids Anomalies): a lesson shows only what it teaches.
- Rejected: easing the turn in as the halves close (at 0.5 rad/s nobody would see it); putting the hall's rock back in the Tutorial (behind the ring it
  is a cave like any other, and it costs a second world build).

## D-491 — S-118a2: an awake old work is a source of the light; its pay stands
- **The machine is the source,** beside the Nexus's ring: every chain that holds an awake one is lit and fast, its own lane too (sparks now run there,
  superseding D-489's still lane). Asleep it powers nothing.
- **A work about to wake counts as lit in the same road build,** so the join that wakes it says "Joined: fly faster along the light". Supersedes D-489's
  "Lead the light to the Nexus to use it" there: since this slice that would be false.
- **Sparks run away from the source** on every link (before, only the ring's own link was sure to), since there are two kinds of source now.
- **Pay unchanged (20 ◆ + 6 ▲, 30 ◆ + 12 ▲).** `workrun` (mid build, 12 seeds × both modes): pay ÷ cost 1.25 Veil, 1.28 Deep, Surge ÷ Drift 0.97; 32 seeds:
  1.22 / 1.14 / 0.95. The road it powers afterwards is a bonus the gate leaves out.
- Rejected: a toast or Log line about power (D-483: the running sparks and the speed say it); counting the seconds at the site as cost (Deep 0.05 min, under 6 %).

## D-492 — S-117b: a road carries power; all four kinds in one slice
- **The numbers of D-488 stand** (`POWER_R` 4; Geode × 1.5, Relay 4 cells, Ward 0.5 s, Heat Sink 7 cells). `geoderun --powered`: whole bank × 1.08 Drift, × 1.05 Surge
  (≤ 1.15), share 23.9 / 19.1 % (≤ 25), Drift ÷ Surge 1.17 (0.8–1.25), pay back 9.4 / 9.5 min.
- **An awake work's machine powers too,** not only its posts: it is a lit road node like the rest, and an exception would need explaining.
- **One command, both gates:** `geoderun --powered` runs each seed off and on; its first four lines are the old gate, unchanged. Smoke runs only that.
- **A Ward waiting for its next bolt when the light arrives waits 0.5 s at most.** Pick-up of a Relay stays at 2 cells (part 62).
- **Said in two places:** the tie line in the world, one sentence on each Craft row (part 61). No toast, no word at the thing (D-483).
- Rejected: a tie shown to an old work's post not seen yet (it would give the hall away); power for a Decoy (spent on use).

## D-493 — Design 412: a reach ring shows only while it answers a question
- **Relay's ring while you carry cargo near it, Heat Sink's while your beam is hot inside it, Ward's while you are about to place one** (built with S-115b). Three faint
  rings at once say nothing on a phone; one clear ring says where the Relay banks. Rejected: a colour each (they still cross); no rings (power's wider reach would be unseen).

## D-494 — S-116b: the Nexus's ask pays 2 ▲ / 4 ▲, at once, and leaves the hint slot to the goal
- Supersedes part 60's 4 / 8 ▲ "at the next bank" and its place in the hint slot. The trip costs 6–11 worth and the site pays for itself, so 6 / 12 worth
  on top is already a clear yes. From minute 5 there is always something to ask, so a standing hint would hide the world's goal for good.
- Rejected: an ask without pay (then it is only a map mark); a saved debt paid at the next deposit (state for nothing).

## D-495 — S-118b: the Wanderer's path is planned whole, passes the core, and leaves ore standing
- Planned at entry: 144 of 144 prototype paths clear of every site. Pay ~30 worth (35 s of attention), not a minute of mining; its own gate, `wanderrun`.
- Rejected: steering as it goes (can box itself in); eating the ore in its way (the player's ore, gone); leaving it as pickups (pay without the company).

## D-496 — S-117c: set rock is its own cell type, and falls back to Weave
- Hunters wait at woven walls because those open again; a lasting one of that type would switch the hunt off. Outside its rules a cell is laid as ordinary Weave: no new
  refusals to learn. Rejected: a stall clock behind woven walls (undoes B-120); refusing to weave on a road's line (a 45 s gate there is a good Surge tool).

## D-497 — S-115b as built: one set of kinds still to say, and what the spec left open
- **No queue of toasts:** what is unsaid is a set, looked at twice a second; a kind is said while a live one is in the core's light and nothing holds it back. That one rule
  gives the 12 s, the holds and "said at the next meeting". It also waits while another toast is up, so the words, the cue and the ring come together.
- **The Gyre's and the Crucible's words are not held back by their own boss** (nor its embers): its reach (10 cells) is wider than the core's light (8), so in play they
  would never have been said. Another kind's words do wait there.
- **A site lost while the words waited is not spoken of** (a silent Chord, a shattered Knot, a snapped Seam): the next live one is.
- **Vault cache, wall, Boss plate, Chord, Seam have no beam note now:** a player whose Log already has the kind met has seen or can read it there.
- Rejected: saving what is unsaid (a New World or a reload would need it cleaned; the Log has the rule); queueing the words behind other toasts (the ring would come first).

## D-498 — Audit 414: a gate's key reads values from `config-2.js`, and a boss's toast stands on its bar
- **`config-2.js` enters a gate's key as the values its files import** (amends D-455): adding a number for the HUD no longer reruns 40 minutes of bots. A file that takes it
  whole, or a function exported from it, makes the whole text count again. `config.js` still counts whole: its functions read other constants. New numbers go in `config-2.js`.
- **On the smallest phone a toast in a boss fight stands on the boss's bar** (supersedes D-484's 44 px there), so one rule holds at every size: ≥ 60 px from the core in portrait.
- **Words held back are judged by where the thing is now** (B-188), not where it was first met.
- Rejected: fewer gate seeds (weaker gates); dropping the toast during a boss.
