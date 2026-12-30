# 07 — Build Specs, part 69: the first-find card (Design 437)

Continues `07-Build-Specs-68.md`. Step 3 of `04-Roadmap-14.md`, one PR each: **S-123** the card (Build 438), **S-124** the Log button and fuller entries (Build 440), **S-125** the creatures (Build 441); both in part 70.
No save change in any (the Log has its own key). *Measured* = run in Design 437 on a scratch copy of v1.40.377; the whole smoke ran on it.

## S-123 — ✅ built (438, D-533) — the first-find card (F-8, F-9, F-14, F-15, F-18, F-20, the rest of F-11)
**The rule.** The first time a kind is met, one card says what it is and what to do, with its picture. **The world holds still under it, in Drift and Surge alike,** until the player closes it. It comes once a kind, ever, for all 19 kinds of the Log.
It takes the place of S-115b's "what to do" toast; "Log: Knot done (4 / 19)" stays a toast.

**What holds still:** everything, as under the map and the pause menu (0 s of play passed in 0.5 s, *measured*). So a card never costs time: an Aurora's 40 s, a Rift's 45 s, a Wanderer's 20 s and a Chord's 4 s all wait.

**When.** `hail.js` keeps its holds: never before the first upgrade, with a foe within 8 cells, in a Wake, at another kind's boss or in the tutorial. The changes:
- **Not while the Core Matrix is open:** the world runs on under that sheet, so a card would open over it (today's toast lies unseen under it). `main.js` holds `hail.step` while `panelOpen`.
- **60 s between two cards** (`HAIL_GAP_S`, from 12). A miner that buys and moves out, 12 seeds × both modes, all 19 kinds:

| Gap | cards by 5 min, median / most | by 10 min | in 25 min | within 20 s of the last |
|---|---|---|---|---|
| 12 s | 6 / 8 | 11 / 14 | 11–12 | 30 % |
| 30 s | 5 / 6 | 10 / 12 | 11 | none |
| **60 s** | **3 / 4** | **7–8 / 9** | **8–10** | none |
| 90 s | 3 / 3 | 5–6 / 7 | 8–9 | none |

- **Told is kept.** What waited is told at the next meeting, also after a reload: the Log's key gains `told: { id: 1 }`, set as a card opens (S-124: or as its entry is opened in the Log). A stored Log without `told` counts every kind it has met as told: no old player gets a card for what they know.
- `weather-start` and `rift-open` say their toast only when no card comes for them now (else the card waits 5 s behind a toast with the same words). The other events' toasts stay, and the card waits for them.
- `inLight` gives no place for a kind that has none: weather (no ring pulse), and a Spire's is the Spire's centre, a Rift's the pocket's. Today only kinds with a toast text come here.

**The card** (`#find`, `findcard.js`; a `back.js` layer): picture, "New find", name in its colour, what it is (dim), what to do (15 px), "Kept in your Log", **Got it**.
- Portrait and desktop: at the bottom, 440 px at most, so the thing stays in sight above it. Landscape: on the right, 46 % wide (72 % up to 700 px).
- *Measured,* all 19 texts at 320 × 568, 360 × 640, 390 × 844, 568 × 320, 844 × 390, 1280 × 800, normal and Large: **none scrolls**; 163–379 px tall; at 390 × 844 the core is never covered. At 320 × 568 and 568 × 320 it is: the ring pulse then runs as the card closes.
- **It can't be closed by accident:** nothing counts for the first 0.6 s (`CARD_ARM_S`), a held key never does, a tap outside doesn't. Then Got it, Enter, Space, Esc or the phone's back. Esc never falls through to the pause menu.
- The soft cue sounds as now; the pulse starts when the card closes. The beam stops, a Pulse's charge drops (as in any pause).
- `main.js` is at 598 lines: the hold is one line there (`findCard.open` beside `pause.open`, in all five lists that name it), the rest in `findcard.js`.

**The pictures:** the game's own drawing, not new art. A dev tool (`tools/finds.cjs`, as `storeshots.cjs`) draws each kind in a pinned world with the light and the core off, 192 px square, onto one sheet, `icons/finds.webp`: **50 KB** for 16 (*measured*; viewed, all read well).
- Cells across: Anomaly, Vault, Seep, Bolide, locked vault 7 · Temper 8 · Chord, Knot, Gel 9 · Seam 11 · Spire 13 · the four bosses 15–17 · an old work 20. To stage better than the prototype did: the Bolide's own body (it showed the empty pocket), the Triad and the Antipode risen, the Rift open, the Wanderer. Weather keeps its glyph ≋, large.
- `icons/` is deployed already. The sheet is asked for once as a world starts, so it is there offline; until it has loaded, and for a kind without a tile, the glyph stands in the frame.

**The texts:** `src/finds.js`, `{ id: { is, act } }`, numbers from the config. The owner's approved words (D-528) stand word for word; the others follow his rule (Q-087).

| Kind | What it is | What to do |
|---|---|---|
| Anomaly | A star buried in the rock. It makes you stronger for a while. | Dig it free and fly through it. The boost lasts until you bank your cargo. |
| Vault | A ring of hard cells with a white cache inside. | Cut through the ring and break the cache: 20 ◆ and 6 ▲ burst out. |
| Rift | A patch of rock near you has turned to ore. | Mine all of it before it turns back. You have 45 seconds. An arrow points to it when it is off the screen. |
| Weather, Drift | Green sky: lucky time! | *(approved)* For 40 seconds, ore you mine may give 1 extra. |
| Weather, Surge | A static storm. | For 40 seconds more Glitches come. Stay near the Nexus if you are hurt. |
| Wanderer | A friendly visitor. | *(approved)* Fly beside it … or it runs away. |
| Chord | Marked cells that belong together. | Dig your way to all of them first. Once you break one, you have 4 seconds to break the rest. Too slow, and they turn to plain rock. |
| Seep | Glowing liquid. | *(approved)* Break it open … 2 extra. |
| Bolide | A heavy crystal you can tow. | Dig a way 2 cells wide and touch it: it follows you. Bring it to the Nexus for 8–12 ◆ and 2–4 ▲. |
| Knot | A crystal tied into the rock. | *(approved)* Don't shoot the Knot itself. … |
| Seam | A vein with two bright ends. | Start at a bright end and cut it cell by cell. Any other cut breaks it, and it pays nothing. It is worth 5–8 ◆ and 5–7 ▲. |
| Old work | A broken machine. | *(approved)* One or two of its lamps are missing. … |
| Gel | Thick slime. It slows you down. | Touch the beads in it: each gives ▲. The ring that swims in it is the Ripple. Catch it for 3 ▲: touch it in Drift, beam it in Surge. |
| Spire | One of five dark Spires. Lighting them all is your goal. | *(approved)* Feed it 80 ▲ from inside. … |
| Temper | Rock that a cold beam can't cut. | Keep your beam on it until it runs hot: then it cuts. Pays 1 ⬟ and 8 ◆. |
| Locked vault | A vault with a rule of its own. | *Shoal:* Cut its ring against the current. *Kiln:* Its ring cuts only for 3 seconds after each flare. |
| Gyre | A boss. It pulls you round. | Cut the bright plate each time it moves on (Surge: any plate). When the plates are gone, cut the core. |
| Crucible | A boss. It throws flares. | Cut the lit plate, then each next one (Surge: any plate), then the core. Dodge its flares. |
| Triad | A boss in three parts. | Linked Nodes are shielded. Get rock between two of them to cut the link. Break all 3, then the Heart. |
| Antipode | A boss. It always stands opposite you. | It opens only when rock stops it from reaching that spot. Move so that rock is in its way, then beam it. |

**Checks:** part 70. **Rejected:** D-531.
