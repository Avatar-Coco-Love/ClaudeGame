# 07 — Build Specs, part 73: Thieves and Defend read again, the Long night, ≡ (Design 447)

Continues `07-Build-Specs-72.md`. One PR each. D-544.

## S-128 and S-129 read against the code
Where these differ from part 72, **these count**.

**S-128, Thieves**
- **First, B-214** (a leak found today, same PR): `light.js` `holeSprite` keeps one canvas for every radius it ever drew, and leaving gel eases the core's light over 2.5 s, a new radius each frame. *Measured* at 1280 × 800: three walks out of gel leave 437 sprites, 100 MB, held until the zoom changes. Round the radius to whole 2 px steps and drop the map past 64 entries. Check: 20 walks out of gel, ≤ 64 sprites.
- **The title's Drift line is not true yet.** It says "creatures far out may take some of your cargo" (`MODES.drift.blurb`, `config.js`; also in the Guide and under the Nexus sheet's switch). New: "Calm. Nothing can hurt you. Mine, explore, and build at your own pace." True with Thieves on or off; the Thieves row says the rest.
- **The row's words,** right for every ring (the Shoal pays ≈, the Kiln ⬟) and for what is lost (a hunter gives 85 % back, D-206; a Burrower's and a Mote's bite is gone): "On. Thieves come for your cargo. Shoot them: each one pays, and most give back what they took."
- **The swarm and the Burrower pay loot in Drift today;** hunters pay none. "Pays" is on top of that loot, as measured. The ring that counts is the one the core was in when it spawned; ring 0 pays none.
- **Switching off** clears all three kinds: `clearHunters`, `clearSwarm`, `clearBurrower`. `updateSwarm` and `updateBurrower` read `thievesOn` where they spawn, not at the top: a Gyre's motes use the same loop.
- **Gyre's motes pay no bounty** (`m.boss`): a boss would be a purse.
- Save format 52. The bite: `BURROW_BITE`.

**S-129, Defend**
- **The four-minute wait must be saved,** or a reload skips it: `defendAt`, the `stats.time` when the last one ended, beside the ranks. A defence cut off by a reload or by leaving starts the wait too.
- **"Other spawns wait, as in a Wake"** is not free: `game.wake` is read by name in `glitch.js`, `hunter.js`, `mote.js`, `burrower.js`, `weather.js`, `rift.js`, `wander.js`. One helper, `held(game)` = a Wake or a defence, in each. Defend can't start in a Wake, with a boss awake or in the ending.
- **The field:** `flow.js` builds only round the core. Export a builder that takes any centre and its own arrays. Its `woven` pass opens `T.WOVEN` only: raiders need `T.SET` open too.
- **Tapping Defend closes the sheet:** the world runs on under it.
- **Raiders are drawn after `drawLight`,** as hunters are, or the dark hides them.
- **What the pot is** (▲ + ◆): 13 + 21 · 17 + 24 · 20 + 30 · 23 + 36 · 27 + 39. Held k of 12 pieces: k / 12 of each, rounded down, at least 1 ◆.
- No thief switch is asked: Defend works in calm Drift.

## S-131 — Long night (F-3, D-538)
**The idea as it was asked:** less light, ore pays more, both modes.
**What measuring says:** less light alone is no price. A miner that knows only ore it has had in its light, 16 seeds × 10 min in one ring, mid build, ◆-worth against its own day:

| Core's light | Veil | Deep | Shoal | Kiln |
|---|---|---|---|---|
| × 0.6 | 0.99 | 1.01 | 0.99 | 1.02 |
| × 0.35 | 0.96 | 0.96 | 0.99 | 1.01 |
| × 0.25 | 0.85 | 0.97 | 0.91 | 0.96 |

Ore lies close enough to go from one vein to the next. So "the dark pays more" would be free ore for a dim screen (+1 an ore cell: 1.38–1.56 ×, for nothing). **The night must ask for something: light you set.**

**The rule: at night, ore in your lights gives one more.**
- **Long night** is a switch in the Nexus tab under Thieves, both modes, off, free, any time you are there.
- On, the core's light is × 0.6 (260 → 156 px).
- **Every ore cell broken inside a Beacon's, a Relay's or a lit Spire's light drops one more item of its kind.** Always, no dice. Yours or the Echo's. Not in the core's own light, not in the Nexus's.
- *Measured,* a bot that sets a Beacon where 4 or more ore lie unlit within its light, picks it up when the vein is done and buys more at 2 ▲:

| ÷ its day | Veil | Deep | Shoal | Kiln |
|---|---|---|---|---|
| Night, no lamps | 0.99 | 1.01 | 0.99 | 1.02 |
| **Night, lamps** | **1.22** | **1.27** | **1.28** | **1.29** |
| the same, seeds 101–116 | 1.22 | 1.27 | 1.21 | 1.26 |

  Surge: Deep 1.22, Kiln 1.22. New core in the Veil 1.03 (the lamps cost it as much as they give), top core in the Kiln 1.25. About two lamps set a minute, two thirds of the ore lit.
- So Beacons get a job beyond roads, and the Scanner says where the next one goes.

**Words.** "Long night" · "Off." / "On. Your own light is weaker. Ore you mine in the light of a Beacon, a Relay or a lit Spire gives one more." Said once as it comes on: "Long night. Set a Beacon by the ore." The Nexus sheet's row is the only door; no Log entry.
**What else reads the light:**
- `coreLight()` is the one place for the factor. The ease in and out steps over 1 s (B-214's rounding first). The Glitch eyes in `render.js`, the aurora (`weather.js`, its bonus and outlines), a star's "near" (`anomaly.js`) and the Log's sight (`log.js`) read `LIGHT_RADIUS`: the eyes and the aurora follow `coreLight()`; stars and the Log keep the old radius.
- `CORE_REVEAL` (the map) stays: the map is memory, not light.
- **After the ending** the dark is lifted to 0.5; with the night on it is 0.93 again (`darkAlpha`).
- Creatures, tells and Scanner marks are drawn over the dark already. The tutorial never has a night.
**On screen:** a lit pool's edge is a thin ring in the Beacon's hue while the night is on, so in or out can be seen; the extra item leaves the cell a beat later. Seen at 390 × 844: at × 0.6 the wall beside you reads; × 0.5 leaves two cells, too little for a thumb.
**Code:** `night.js`: `nightOn(game)`, `nightBonus(game, x, y)` asked in `breakCell` beside `auroraBonus`; `game.mods.night` (S-128's `mods`; a missing key is off, so no format step). It adds to aurora, steeped and rift ore, once a cell. Numbers in `config-2.js`.
**Checks:** the bonus inside, on and outside each kind of light, and none in the core's or the Nexus's; the Echo's cells; off = today's game to the last item (one seed, 10 min); both modes; old save off; the ending's dark; the row at 320 Large. `tools/nightrun.mjs`, the bots above, 24 seeds on two sets (D-518): lamps ÷ day 1.10–1.35 in each ring and both modes, no lamps ≤ 1.05.

## S-132 — ≡ opens the pause menu (D-538, Q-088)
**Now:** ≡ saves and drops you at the title; the pause menu opens only with Esc, so a phone never sees it. It has all five buttons and fits at 390 × 844, 320 × 568 and 568 × 320 without a scroll.
- **≡ does what Esc does in play:** `input.pressed.add('escape')`, so it opens under the same conditions. No case is lost: every sheet and the map lie over ≡, and the ending's overview hides the HUD.
- **Opening it saves** (`persist()` in `show`): ≡ was how a phone player made sure, and many close the app from there. "Your world is saved" is then true as it is read. The tutorial saves nothing, as now.
- **The phone's back key stays:** in play it goes to the title, saved; on the menu it closes the menu. So back, back still leaves the app; the owner asked for ≡ only.
- **Words that change:** the button's title, "Menu"; the Guide's row, "Pauses the game: Resume, Settings, Guide, Log, or Quit to the title. Your world is saved."; "An older world can Grow there" becomes "An older world can Grow on the title."; `TUT_DONE_LINE`, "Done · ≡ → Quit to title to leave".
- **Tests:** about 15 places click `#menu-btn` to reach the title (`touch`, `tutorial`, `tutoffer`, `slots`, `words`, `log`, `guide`, `keys`, `quality`, `textsize`, `turns`). Give them one helper, `quitToTitle(page)` in `pinworld.cjs`: ≡, then Quit.
**Checks:** ≡ by tap and click, both modes and the tutorial: the world stands still, Resume goes on, Quit is the title with the save written; the save is written before Quit; ≡ twice quickly opens one; back in play and on the menu; Settings, Guide and Log opened there close back to it.
