# 05 — Changelog

One entry per merged PR, newest first. Version = `<major>.<minor>.<PR count>` (D-046: minor = milestones shipped; 1.0 = M5; D-105: patch = PRs since 1.0.0). `VERSION` in `src/config.js` must match the top entry
(`tests/docs.cjs` enforces it). Write for a player: what changed on screen, not how it was coded. Detail lives in `09`.

## v1.21.239 — 2026-12-05
- Knots: once you have cut half of a ring round a knot, each rock cell that still ties it shows a faint ivory square,
  so you can see exactly what is left to cut. The old islet outline (which rarely appeared) is gone.
- A beam that only brushes a knot as a ring cell breaks no longer ticks or shows "don't hit it"; holding the beam on
  the knot still warns you.

## v1.21.238 — 2026-12-05
- Planned (no change on screen yet): after play-testing knots, the next update marks the exact rock cells that still
  tie a knot once you have cut half a ring round it, and stops the warning tick from firing when your beam only
  brushes the knot while you carve correctly.

## v1.21.237 — 2026-12-05
- Knots now have their own look: a pale interlaced loop on a dark cell. As you carve close round one, a faint outline
  traces the rock still joined to it, so you can see the islet forming and which cell still ties it. Hitting a knot
  gives a warning tick and a hint; freeing one chimes and shows "Knot freed +8 ◆ +1 ▲"; breaking one cracks dully.

## v1.21.236 — 2026-12-05
- New in the Veil and the Deep: knots, 4 in each ring, sealed in rock. Carve a ring round one until it stands alone
  (or with at most 8 rock cells round it) and it pays shards and prisms; beam the knot itself and it shatters for
  nothing. Its own look, sound and map mark come next.

## v1.21.235 — 2026-12-05
- Behind the scenes (no change on screen): a health check; the toast code moved to its own file, and the HUD layout
  test now also covers a 393×760 phone.

## v1.21.234 — 2026-12-05
- Desktop: with more than one kind of placeable carried, the dim strip of the others now sits beside the count on the
  ✦ button instead of under it, so the count no longer overlaps it (also with Large text).

## v1.21.233 — 2026-12-05
- Planned (no change on screen yet): the next gameplay chapter, Knots: glowing knots sealed in the Veil and the
  Deep that pay out when you carve a ring of tunnel all the way round them, without hitting the knot itself.

## v1.21.232 — 2026-12-04
- Version history: "Older versions" now loads at least 20 entries a tap, so the early versions are a few taps away
  instead of thirty.

## v1.21.231 — 2026-12-04
- Phones held upright (most sizes): ♪ and ≡ are back at the top, right beside the map. The resource card stacks its
  counts in two columns to make room, and the mode name shows again when you switch modes.

## v1.21.230 — 2026-12-04
- Tablets with a keyboard: pressing your first key while Settings is open (Tab, say) now shows Keys right away,
  without closing and reopening Settings.

## v1.21.229 — 2026-12-04
- Tablets with a keyboard: once you press any key, Settings shows Keys, so you can rebind controls on an iPad or
  Android tablet too. Phones without a keyboard look the same as before.

## v1.21.228 — 2026-12-04
- Planned (no change on screen yet): tablets with a keyboard get key rebinding in Settings, Version history loads
  older versions in bigger steps, and the desktop ✦ button stops crowding its count.

## v1.21.227 — 2026-12-04
- Desktop: ♪ sits over ≡ left of the map, and the named actions (⟂ ◎ ✦ ◇ ❖, with their keys) line up under the map's
  right edge; on screens under 840 px tall they fold into three short rows, so they never reach where you aim.

## v1.21.226 — 2026-12-04
- Phones held sideways and short touch tablets (like 1024×600): ♪ sits over ≡ left of the map, and the actions form two
  rows left of them (✦ ◎ ⟂, then ❖ ◇), all up at the top, far from the aiming thumb.

## v1.21.225 — 2026-12-04
- Phones held upright between 381 and 400 px wide (most iPhones, Pixel 7): ♪ and ≡ now sit below the map beside the
  action buttons, so a big bank never slides under them.

## v1.21.224 — 2026-12-04
- Phones and tablets held upright: ♪ and ≡ now sit left of the map, one above the other, and the action buttons form a
  column under the map (two columns on shorter screens), clear of the aiming thumb. The mode name shows left of ⟂ (the
  narrowest phones keep ♪ ≡ lower, beside the actions, and name the mode in the centre message).

## v1.21.223 — 2026-12-04
- Planned (no change on screen yet): the sound and menu buttons move left of the map, one above the other, and the
  action buttons line up in a column under the map, out of the aiming thumb's way.

## v1.21.222 — 2026-12-04
- Checked: reloading the page with a menu open loads the game once, not twice (the phone back fix stays inside the
  same page). A test now guards it.

## v1.21.221 — 2026-12-04
- Installing the game from the browser now shows two phone screenshots in the install sheet (where the browser
  shows them). Behind the scenes: the store listing text and pictures for the coming Android app.

## v1.21.220 — 2026-12-04
- Phone back button: after the page reloads (or Android brings the app back) with a menu open, one back press
  leaves again from the title, no extra presses.

## v1.21.219 — 2026-12-04
- Installed as an app, the game now asks for the whole screen (no status bar strip) where the browser allows it.
  Behind the scenes: the files for the coming Android app (its name, colours, icon and a manual build).

## v1.21.218 — 2026-12-03
- No change on screen: a design pass over the back button and Settings → About on phones, and the plan for the
  store listing pictures and text.

## v1.21.217 — 2026-12-03
- The back button now steps out of one thing at a time: Keys view to Settings, Version history or Feedback to
  Settings, the full map or the Core panel to play, and in play it saves and returns to the title (as ≡ does). Esc
  closes things in the same order. On the title, back leaves the game as before.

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

Older entries: `archive/changelog-*.md` (latest: `changelog-v1.21.208-v1.21.211.md`).
