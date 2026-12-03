# 07 — Build Specs, part 36: owner ask — choose what B places (Design 262, D-317)

Continues `07-Build-Specs-35.md` (M26 Temper; S-94b2 / c follow this slice). Patch versions, no milestone (as S-93,
D-302). One PR (D-063), usable end to end (D-139). No save change: `craft.last` is already saved.

**Why (play-test, Design 262):** the owner asked "How do I place a relay? I don't see them anymore." Measured at
390×844: craft a Relay, then a Beacon. The HUD place button shows only ✦2; the carried Relay is on no HUD element, and
B / ✦ keeps placing Beacons until all are gone (`placeKind` = the last crafted kind, S-22). The Craft tab's Relay row
still says "Tap ⊕ out in the caves", which the HUD contradicts. The Guide's Craft section has only the Geode card.
Nothing vanishes: placed Relays stay (picked up only by B inside their 64 px ring, D-092; refunded only by a lair
stamped into an old save, S-90). The fault is choice and feedback, not loss.

## S-95 — Place picker: the Craft tab chooses what B / ✦ places; the HUD shows every carried kind
- **Choose:** in the Craft tab, each row with Carried ≥ 1 gets a small toggle under its text: "Places next" (selected,
  cyan outline) or "Place this next" (tap / click: `craft.last = kind`, the panel redraws). Crafting still sets
  `craft.last` (unchanged rule); picking up still does. One rule: B / ✦ places `craft.last` if carried, else the first
  carried (`placeKind`, unchanged). No new key, no long-press (D-317).
- **See:** the HUD place button keeps the active glyph + count; when another kind is carried, a strip of the other
  carried glyphs (dim, 10 px, no counts) sits under the button, inside its `hudzone` box (D-235; `hudzone.cjs` at 320
  and short landscape). Touch and desktop alike. The strip is a read, not a button (tapping it does nothing new).
- **Teach:** the Relay row's text adds "Place it ≥ 24 cells from the Nexus" (from `RELAY_MIN_D`, never inline). The
  Guide's Craft section gets Beacon ✦ and Relay ⊕ cards (dim until first affordable, as the Geode), each line
  ending "pick which one B places in the Craft tab" (desktop: the bound key name; touch: ✦).
- **Checks (`placepick.cjs`, node + browser, in smoke):** craft Relay then Beacon → the strip shows ⊕, the button ✦;
  "Place this next" on the Relay row → `placeKind` = relay, the button shows ⊕, and a place ≥ 24 cells out adds a
  Relay; the toggle shows only on carried rows; Guide has the two cards; `hudzone.cjs` still passes with the strip.
  Fails on v1.20.202 (no toggle, no strip). Screenshot 390×844 with ✦ active and ⊕ in the strip.
- Cut: a cycle key (new input; touch would need another button, D-235's corner is full), long-press cycling (hidden),
  auto-picking the Relay at full cargo (the core would guess intent), a radial menu.
