# Changelog archive: v1.14.141–v1.14.150 (moved word for word from `05`)

## v1.14.150 — 2026-11-29
- **New top-left HUD card** (your pick of the mockups): your bank on the left, round gauges for **Cargo** and, in Surge,
  **Hull**, with chips below. It fades out when nothing has changed for 4 s and comes back the moment something does,
  with a small **+n** over each count a deposit just raised. It stays up while cargo is full, hull is at half or less,
  or you are at the Nexus. **Settings → Always show HUD** keeps it up all the time.

## v1.14.149 — 2026-11-29
- No change in play. Planning: a Guide to the buttons (from the menu) and a map you can zoom and drag are specced next
  after the Weave; the hunter fix that lets your beam hit a hunter pressed against the core is re-planned.

## v1.14.148 — 2026-11-29
- Touch: a swipe that starts on the minimap now aims, just like a swipe under the cargo panel on the left. Only a quick
  tap on the minimap opens the map; a mouse click on it still does.

## v1.14.147 — 2026-11-29
- Rock now reads as cut crystal: every wall is faceted into lit triangles in its own colour, brighter on the faces
  turned to the top left. Tunnels, woven walls, the world's border and structures (vaults, Spires) stay plain.
  Graphics Low keeps flat rock.

## v1.14.146 — 2026-11-29
- No change in play. The fix for the beam missing a hunter pressed against the core was measured against every balance
  check; it upsets the Deep's Surge balance under every tuning tried, so it waits for a design pass.

## v1.14.145 — 2026-11-29
- No change in play. Health check: two fixes to the hunter test bot's trace (a lone hunter hitting twice no longer
  counts as a pile-up; a one-seed trace no longer prints a pass / fail verdict).

## v1.14.144 — 2026-11-29
- No change in play. The hunter test bot can now trace every hunter contact; it found that the beam misses a hunter
  sitting right on the core (fixed next, with the hunters' Surge balance).

## v1.14.143 — 2026-11-29
- No change in play. Design pass: the Weave's Surge trouble is narrowed to the Kiln, and faceted rock is planned.

## v1.14.142 — 2026-11-29
- No change in play. The hunter test bot now tries the Weave; it helps in Drift but not yet in Surge, so the Weave's
  balance gets a design look before its test joins the release checks.

## v1.14.141 — 2026-11-29
- The Weave no longer lays rock on top of a placed Beacon, Relay, Heat Sink, Ward or Decoy: those cells stay open
  ("Something is in the way"), so a placed item is never buried, dark or out of sight.
