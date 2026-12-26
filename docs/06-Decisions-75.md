# 06 — Decisions, part 75

Continues `06-Decisions-74.md` (part 74 full after D-508). Same rules: supersede, never silently edit.

## D-509 — S-117c as built: set rock, what the spec left open; M44 closes as v1.39
- **A gate on your own road doesn't stop the building.** Rock on a road's line is woven, and while it stands the road beyond it is dark; by the letter of part 64 every later
  cell of a ring drawn round a Beacon would then be woven too. So while such a gate stands, `setHere` reads the road as it was before it. Rejected: setting rock on the line (it would cut the
  road for good); lighting the road through a woven cell (a gate would then not be one, S-117a).
- **The ◆ comes back to the hold, or on the floor when it is full** (kept, like a death's cargo): taking down a wall with a full hold must not cost 40 ◆. A woven cell beamed open still
  gives none (S-85): it costs a ◆ to have it gone early.
- **It looks different from the first second:** woven is a hollow lattice, set the same lattice on a filled plate, in the terrain's own drawing. No toast (D-483); Research's Weave row says
  it ("It fades, but stays by a lit road") and the beam's one-time note, once a beam runs on through a wall of it, that the ◆ comes back.
- **"Within 12 cells of a Spire or lair"** is measured from its middle: past a Spire's stamp (4) and its Wake lanes (6). An old work's missing posts get a woven cell: they stand by themselves
  when it wakes.
- **The core is saved by rounding down** (B-191), so it never rounds into a wall. Rejected: pushing it out on load (it would have to guess a side).

## D-510 — S-119a as built: the long way home, what the spec left open
- **The Nexus line says the way there:** "Tap Core Matrix, then Craft: a Relay ⊕ banks far ore" ("Press E, then Craft: …"), not "Tap Craft": Craft is a tab inside the Core Matrix sheet, no
  button of that name is on screen. Rejected: opening the sheet on Craft by itself (the player came for an upgrade; the first Research, S-119b, is a one-time case).
- **A far fill is counted once a trip**, and a trip ends in the Nexus ring. Rejected: every time the hold gets full (robbed and filled again, or a Weave cell and its ◆ back, would count two).
- **Nearer than 24 cells the line is the arrow's again:** a Relay can't stand there, so "out here" would be false, and on the last stretch the arrow is what helps.
- Counted from `main.js`, like the ask's 8 s, not in `game.update`: it is words only, and the pay gates' runs are untouched. Not saved: a load counts anew, and a saved Relay ends it again.
