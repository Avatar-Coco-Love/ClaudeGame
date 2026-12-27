# 04 — Roadmap, part 11: Players' feedback, session 396

The owner's friends played v1.35.336 and he passed on their notes (chat, D-473). Every item is here. This part comes before
the rest of the queue; after it, S-113c (`pacerun` gate, closes M42) and part 10.

## Keep
- "Really fun and playable." They love the pixel pickup sounds: don't change them.

## Done in S-114a (session 396)
- ✅ Music and sounds in the main menu.
- ✅ "Send through Git" is confusing: the Feedback sheet says what GitHub is, plus "Copy my message".
- ✅ Simpler upgrade descriptions, less to work out.
- ✅ M for the map. ✅ The player marked on the map. ✅ A larger map on large screens.
- ✅ Some grid lines brighter than others.
- ✅ Esc doesn't open a menu: it opens the pause menu.
- ◐ "Radiance: why do we need it lit?" The text now says why; more use for it comes with the Nexus work below.

## S-114b ✅, session 398 (Build, D-476): all four done
- Geode and Relay share B: hold B opens a radial menu of what can be placed, and the game says so. He felt he had to place the
  Geode before the Relay. A touch equivalent on ✦.
- A placed Geode must show it is working through its 40–90 s (progress, "it works by itself"): players think it is broken
  and keep picking it up.
- The purple and pink blocks with symbols read as ore but are only harder rock: make dense rock look like rock. Keep the
  colour-blind read (D-430).
- Players need to know what they are hitting and what it is for: a name label on what the beam hits (built in 398, gone in 403: D-483).

## Design 397 ✅ the big four, specced (D-475; `07-Build-Specs-60.md` / `-61.md`)
What they asked → what gets built. Build order, one PR each (Design 402, D-481): S-115a ✅, S-117a ✅, S-117d ✅ (roads show what they
need, D-485), S-116a ✅ (D-486), S-118a1 ✅ (D-489), S-118a2 ✅ (D-491), S-117b ✅ (D-492), S-115b ✅ (D-497), S-116b ✅ (D-499), S-118b ✅ (D-500), S-117c ✅ (D-509). Changes to the specs: `07-Build-Specs-62.md`, then `-63.md`,
`-64.md` (Design 412 ✅, D-493…496: four specs checked), `-65.md` (Design 417 ✅, D-501…506).
1. **More events and encounters, more structures, a sense of learning:** S-118a ✅ old works (a broken light road to repair) ·
   S-118b ✅ the Wanderer (a visitor to keep company, D-500) · S-115b ✅ the first meeting says what a thing is.
2. **A glossary of events that shows which you have done:** S-115a ✅ the Log ("?", met, done; survives a New World).
3. **The Nexus does more than be a hub, Radiance included:** S-116a ✅ ore broken in its light banks itself · S-116b ✅ the Nexus
   asks for a site you have met and not done.
4. **Drift needs love, building:** S-117a ✅ (D-479) light roads (Beacons in line join; fly 1.4 × on them) · S-117b ✅ a road powers what
   stands beside it · S-117c ✅ set rock, walls that stay (D-509). The same rules in Surge.

Milestones, versions given in the order they close (as M31 / M33): **M43 the Log and the living Nexus** (S-115a, b, S-116a, b) ✅ v1.36 (D-499) ·
**M44 light roads** (S-117a, d, b, c) ✅ v1.39 (D-509) · **M45 old works** (S-118a, b) ✅ v1.37 (D-500). **Order now (D-506):** S-113c ✅ closed M42 (v1.38), S-117c ✅ closed M44 (v1.39), S-119b ✅ closed M46 (v1.40).

## M43 — the Log and the living Nexus (D-475, `07-Build-Specs-60.md`, `-64.md`) ✅ v1.36
S-115a ✅ the Log (D-478) · S-116a ✅ ore broken in the Nexus's light banks itself (D-486) · S-115b ✅ the first meeting (D-497) · S-116b ✅ the Nexus asks (D-499).

## M45 — old works and the Wanderer (D-475, `07-Build-Specs-61.md` … `-64.md`) ✅ v1.37
S-118a1 ✅ old works (D-489) · S-118a2 ✅ an awake one powers roads (D-491) · S-118b ✅ the Wanderer (D-500).

## M44 — light roads (D-475, `07-Build-Specs-61.md` … `-65.md`) ✅ v1.39
S-117a ✅ Beacons join (D-479) · S-117d ✅ a road says what it needs (D-485) · S-117b ✅ a road powers what stands beside it (D-492) · S-117c ✅ set rock (D-509).

## M46 — the second hour, said (D-505, `07-Build-Specs-65.md`) ✅ v1.40
S-119a ✅ (D-510) a Relay named when the way home is long (one adds a third to a far miner's income, three 80 %) · Design 422 ✅ words checked (D-512) · S-119b ✅ (D-513) where Lumen ● is, and "Research ready".
Now **ask the owner for a second play-test round** with his friends before speccing more content.
