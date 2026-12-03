# 05 — Changelog

One entry per merged PR, newest first. Version = `<major>.<minor>.<PR count>` (D-046: minor = milestones shipped; 1.0 = M5; D-105: patch = PRs since 1.0.0). `VERSION` in `src/config.js` must match the top entry
(`tests/docs.cjs` enforces it). Write for a player: what changed on screen, not how it was coded. Detail lives in `09`.

## v1.21.216 — 2026-12-03
- Settings → About → "Privacy" opens the privacy page: what stays on your device, what is sent (nothing unless you
  send feedback), no ads, no accounts. "Delete all game data" erases your world, settings and drafts here.

## v1.21.215 — 2026-12-03
- Version history no longer shows stray or doubled entries when you close and reopen it while it is still loading on a
  slow connection.

## v1.21.214 — 2026-12-03
- Feedback: Settings → About → "Feedback" (or the new Feedback card at the end of the Guide). Pick a kind, say what
  happened, and open a prefilled GitHub issue or copy the text. Game details (version, world, device, recent errors) are
  included only if you leave the box ticked, and "Show" lets you read them first. Your draft waits for you.
- Version history keeps its close button at the top while you scroll, and its headings say which milestone was done.

## v1.21.213 — 2026-12-03
- No change in play yet: a design pass on Version history. Next up, Feedback: and with it, the history's close
  button stays at the top while you scroll, and its milestone headings say which milestone was done.

## v1.21.212 — 2026-12-03
- Settings has a new About row at the bottom with your version and a "Version history" button: every update, newest
  first, grouped by milestone. Updates since you last looked carry a "New" tag; "Older versions" reaches back further.
  On the smallest phones, Settings now scrolls to show this row.

## v1.21.211 — 2026-12-03
- The big map's legend now has a "Temper" row: an ember cross-hatched square for each heat vein you've seen and not
  yet cut. On the smallest phones the legend may take a fifth line.

## v1.21.210 — 2026-12-03
- No change in play: a health check. The Temper test that keeps Drift and Surge's vein rewards equal is now steadier:
  it only gives a verdict when enough veins were cut, and no single test world can swing it.

## v1.21.209 — 2026-12-03
- No change in play: a planning update. Next, the map's legend gains a "Temper" row (it may take a fifth line on the
  smallest phones). The Shoal gets no Temper-style vein. Before the Play Store's closed test, testers are gathered first.

## v1.21.208 — 2026-12-03
- The Temper milestone is complete. A Temper vein now pays 1 ⬟ and 8 ◆ (was 24 ⬟ and 20 ◆): for the time it takes, about
  the rate of Kiln mining, so a vein is a good detour, not a jackpot. Cutting one is unchanged, the same in Drift and Surge.

## v1.20.207 — 2026-12-03
- No change in play yet: a plan for the Google Play Store. Coming after the Temper milestone: a Version History screen
  in Settings, an in-game feedback form, a privacy page, the Android back button closing panels, optional anonymous
  play data (off unless you turn it on, deletable), and the game as a free Play Store app with no ads.

## v1.20.206 — 2026-12-03
- Temper veins now read everywhere: a seen vein marks the map with an ember cross-hatched square, the Guide has a Temper row, a cold hit ticks dull, the beam's heat passing the key near a vein rings bright, and
  the pay plays the bank chime. Beaming a cold vein shows "Temper: keep beaming until heat passes the tick".

## v1.20.205 — 2026-12-03
- No change in play: a health check. The test suite's load-time check now waits for its background bots to finish,
  so it measures the game, not the tests.

## v1.20.204 — 2026-12-03
- You choose what B / ✦ places: in the Craft tab every item you carry has a "Place this next" button. The place button
  now shows the other items you carry as small glyphs under it, so a crafted Relay is never hidden behind your Beacons.
  The Relay row says it must go 24 cells from the Nexus, and the Guide has Beacon and Relay cards.

## v1.20.203 — 2026-12-03
- No change in play yet: a design pass. Next up, the Craft tab will let you pick which item B / ✦ places, and the
  place button will show every item you carry, so a crafted Relay is never hidden behind your Beacons.

## v1.20.202 — 2026-12-03
- Temper veins now show their key: a vein's rock is cross-hatched, and when your core runs hot enough near one its
  cells light up with a slow pulse (steady with reduced motion). Near a vein the heat arc gets two small ticks at the
  key, and a cold hit gives off a dull grey spark instead of an ember one.

## v1.20.201 — 2026-12-03
- New in the Kiln: six Temper veins, small clusters of dark ember rock with a hot red edge. Your beam bites into them
  only while it runs hot (the heat arc past half); cold, it just warms up. Cut a whole vein before it overheats and it
  breaks open for 24 ⬟ + 20 ◆. Same in Drift and Surge. Older saves keep what you've already seen as it was.

## v1.20.200 — 2026-12-03
- Health check, no change in play: the bolide test bot now tows whichever bolide it actually caught, and a new check
  keeps buffs found inside bolide pockets rare.

## v1.20.199 — 2026-12-03 (M25 Bolide complete)
- Bolides are tuned: towing one home now pays about what the same minute of mining would (Veil 6 ◆ + 1 ▲, Deep
  9 ◆ + 2 ▲), the same in Drift and Surge. A detour worth taking when you pass one, not a farm. M25 is done.

## v1.19.198 — 2026-12-03
- Planning only, no change in play. Coming next: towing a bolide home gets its final tuning, then the Kiln's heat
  becomes a key: veins that the beam only cuts while you run hot.

## v1.19.197 — 2026-12-03
- Bolides now have a look: an ember-gold faceted hexagon that turns slowly while you tow it, on a thin line that
  brightens when it pulls taut. A sealed one stays hidden until you carve into its pocket; then the map marks it
  (an outlined hexagon with a dot, legend "Bolide"). A low hum while towing, a soft knock when the line snags, the
  deposit chime and "Bolide banked +n ◆ +n ▲" at the Nexus. The Guide has a Bolide row.

## v1.19.196 — 2026-12-03
- Bolides arrive (M25, first slice): four heavy crystals rest in sealed pockets, two in the Veil and two in the Deep.
  Touch one to tow it; it trails behind on a short line, slows you a little, and snags in a tunnel only one cell wide.
  Bring it into the Nexus ring for a payout of Shards and Prisms. Falling drops the line; touch it again to pick it up.
  Their look, map mark, sounds and toast come next.

## v1.19.195 — 2026-12-03
- Health check: growing an older world is safer. If the grow fails partway, the world you had stays both on screen and in
  the save, even if you close the page right then.

## v1.19.194 — 2026-12-02
- Growing a world now says so: "The edge has opened: the Shoal lies beyond". In a grown world the full map draws a
  faint dashed line where the old edge was, with an "Old edge" row in its legend; the Guide's Menu card mentions Grow.

## v1.19.193 — 2026-12-02
- Planning only, no change in play. Coming next: in a grown world the full map will show where the old edge was, and
  growing a world will say so with a short message.

## v1.19.192 — 2026-12-02
- An older (smaller) world can now grow in place: on the title, "Grow this world" opens its bedrock edge onto the Shoal
  and Kiln, with 4 outer vaults, Overdrive and the Chart, and keeps your bank, upgrades, Research, map, Spires, Beacons
  and everything you placed exactly where it was.

## v1.19.191 — 2026-12-02
- Health check: a seep you had sealed shut with a Weave keeps its flood when you reload, instead of draining and
  refilling from the spring.

Older entries: `archive/changelog-*.md` (latest: `changelog-v1.18.186-v1.19.190.md`).
