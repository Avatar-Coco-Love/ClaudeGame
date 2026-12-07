# 04 — Roadmap, part 4: Debt (continued)

Continues the Debt list of `04-Roadmap-2.md` (near the 8 KB cap at audit 104). Audits add here; fixes move to
`archive/2026-11-24-04-debt-done.md` word for word.

## Debt
- **Audit 179 leftovers** (sweep in-session, newest code first: `decoy.js` S-77b2, `feats.js`, `hunter.js` contact; fixed:
  B-116 arc key + the `SAVE_FORMAT - n` ban). Open: none new. Audit 174's `lureNo` watch carried once (close at 184).
- **Audit 189 leftovers** (sweep in-session: the S-78b2a lunge in `feint.js`, `slotKind`, `huntrun --feint`; fixed:
  B-118 core-death clears counted as kills, D-232). Audit 184's `side()` / edge watch carried once (S-78b2's runs show
  no read cost from it; close at 194 if still quiet). Open: none new.
- **Audit 194 leftovers** (sweep in-session: the D-235 HUD rows, `feint.js`; fixed: ⟂'s 1 s name covered ◇ ❖ in short
  landscape, D-238). Audit 184's `side()` / edge watch closed on numbers (carried twice; D-238), archived. Open: none new.
- **Audit 200 leftovers** (sweep in-session: `weave.js`, `flow.js` `f.w`, `weaveseal.cjs`; fixed: B-122 the Weave laid
  on placed items, D-244). Open: none new.
- **Audit 204 leftovers** (sweep in-session: `whytrace.mjs`, `huntrun --why / --seed`; fixed: B-124 stacked counted
  a hunter's own re-hits, B-125 `--seed=k` means / verdict off one seed, D-249). Open: none new.
- **Audit 214 leftovers** (sweep in-session: `hudcard.js`, the facets switch, `huntstat` floor / power, Q-055; fixed:
  B-129 a spend ate the HUD "+n"; the reach gate reads 32 seeds, D-261). Open: none new.
- **Audit 224 leftovers** (sweep in-session: `gel.js`, the S-87a hooks, S-86; fixed: B-133 the gel legend row, D-272).
  Audit 219's Mac-mouse wheel watch carried once (close at 229 if quiet). Open: none new.
- **Audit 229 leftovers** (sweep in-session: `ripple.js`, `gel.js` beads; fixed: B-135 a Ripple killed as the core
  falls, D-277). Audit 219's Mac-mouse wheel watch closed (carried once, quiet), archived. Open: none new.
- **Audit 244 leftovers** (sweep in-session: `beam.js` S-90, `world.raycast`, `chordrun.mjs`; fixed: B-139 the raycast's
  `skip` at its origin, D-295). Chord share measured vs supply (bounded in `chord.cjs`). B-137 closed (carried twice,
  quiet); audits 234 / 239 archived. Open: none new.
- **Audit 250 leftovers** (sweep in-session: `seep.js`, `seepview.js`, `seeprun.mjs`, the S-91 save step; fixed: B-140
  a flood saved with its spring woven shut, D-303). Watch: an Anomaly inside a seep's 3×3 (34 / 2400 springs, one on the
  spring: reads open through rock); close at 260 if no play-test minds. Open: none new.
- **Audit 254 leftovers** (sweep in-session: `grow.js`, `growui.js`, `hud.js` `drawOldEdge`, `grow.cjs`, `perf.cjs grown`;
  fixed: B-141 a half-started grown world saved on page hide, D-307). Audit 250's Anomaly-in-a-seep watch carried once
  (close at 260 if quiet). Open: none new.
- **Audit 259 leftovers** (sweep in-session: `bolide.js`, `bolideview.js`, `bolidrun.mjs`; fixed: B-142 the bot caught
  the wrong bolide, D-314; bolide vs Anomaly bounded in `bolide.cjs`). Audit 250's seep watch closed (carried twice,
  quiet). Open: none new.
- **Audit 264 leftovers** (sweep in-session: `temper.js`, `temperview.js`, S-95 `craft.js` / `guide.js` / `main.js`;
  fixed: B-143 the build budget under gate load, D-320). Watch: new Game at 256 rose 67 → 84 → 92 ms alone (sessions
  92 / 144 / 264) as site systems grew; dedupe the repeated site draws if it passes 110. Open: none new.
- **Audit 269 leftovers** (sweep in-session: `temper.js`, `temperview.js`, `temperrun.mjs`; vein vs gel / seep / Wake lanes
  measured clear; fixed: `temperrun` verdict on too few veins, D-333). Audit 264's new-Game watch carried once (98 ms
  alone, 101 under smoke load; close at 274 if under 110). Open: none new.
- **Design 272 note** (Version history play-test): "Older versions" adds one archive part a tap (5–10 entries; 37
  parts to v0.1). Fine for now; if feedback asks, load parts until ≥ 20 entries a tap (no spec yet).
- **Audit 274 leftovers** (sweep in-session: `history.js`, `feedback.js`, `feedbackui.js`, `errlog.js`, `input.js`
  textarea skip; fixed: B-146 a Version history fetch landing after the panel reopened, D-337). Audit 264's new-Game
  watch closed (carried twice: 80–84 ms median alone, under 110). Watch: Feedback's frame window `shift()`s up to
  4000 samples a frame at worst (fine at 60 fps; recheck if a phone profile shows it). Open: none new.
- **Audit 279** (B-147 fixed, D-343; was the Design 277 note, D-340). Sweep: store files, `back.js`, gates; no new
  bug. Watch: `main.js` at 593 lines (split when it next grows). Open: none new.
- **Audit 284** (sweep in-session: S-97a `style.css` grid, `hudzone.cjs`, `touch.cjs`, D-344…347; fixed: B-149 ♪ ≡ on a
  4-digit bank card at 375–400 px portrait, D-348). Audit 274's Feedback `shift()` watch closed on numbers (0.12 µs a
  call at a full 60 s window; carried twice). Open: B-150 1024×600 touch tablets: S-97a's fold reaches the aim zone
  (❖ to 308 > 300): S-97b takes ≤ 640-tall tablets. 5-digit banks at 320 portrait overlap the map (no world holds that).
- **Audit 289** (sweep in-session: S-98a `sawKeys`, `keysui.js`, `keys.cjs`; fixed: B-151 a first key with Settings
  open left the Keys row hidden, D-353). Audit 279's `main.js` watch carried (593 lines; D-351). Open: none new.
- **Audit 294** (sweep in-session: S-98b `history.js`, D-354 CSS, S-98c, layout gates; fixed: `hudzone.cjs` fold
  drift at 393×760 / 412×800, D-359). Audit 279's `main.js` watch closed (carried twice: 566 lines, toasts split
  out). Open: none new.
- **Audit 299** (sweep in-session: S-99a…b2 `knot.js` / `knotview.js`, every cell writer vs the knot listener (Rift,
  Geode, Weave, Burrower, Echo, Pulse, shatter), `knot.cjs` / `knotview.cjs`; fixed: `knotTaken` drew vents / lairs
  twice, D-364). Open: Game still draws `seepTaken` 3× and vents / lairs 3× (seep, bolide, knot, tempers, vents, lairs;
  dedupe if new Game at 256 alone passes 130 ms). Watch: two knots spent in one frame share one toast (`notify`
  dedupes; `knots.last` is the second): needs a cell ≤ 4 from two knots; close at 309 if no play-test sees it. The
  minimap still paints T.KNOT the D-360 blue while the edge is ivory (D-361): S-99b3 picks the map colour (done: ivory, D-365).
- **Audit 304** (sweep in-session: S-99b3 / b3b map mark, Guide and legend rows, `knotrun.mjs`; fixed: B-154 v1.22's
  Version history name, D-368). Audit 299's knot-toast watch carried once (close at 309); its site-draw dedupe goes to
  Build 305 (D-368). Open: none new.
- Build 305 closed audit 299's site-draw dedupe (D-369: one `siteChain` pass, same sites, 17.8 → 16.0 ms in node).
- **B-155** (Design 307 play-test, D-372): cargo-full toast and bottom hint say the same thing at once (`main.js` 153 /
  223). Fixed in Audit 309 (D-374): the hint alone says it; `hud.cjs` checks no cargo toast.
- **Audit 309** (sweep in-session: S-100a `lean.js`, `leanui.js`, the lean through the site draws, save 40; fixed:
  B-155, D-374). Audit 299's two-knots-one-toast watch closed (no play-test saw it). Open: `game.knots.max` /
  `chords` / `seeps` / `bolides.max` are read only by `lean.cjs` (keep: cheap, a test handle).
- **Audit 314** (sweep in-session: S-101a `ledger.js`, save 41, `lean*.js`; fixed: B-156 S-46b2 timing under load,
  edits mid-smoke caught, D-380). Open: none new.
- **Audit 319** (sweep in-session: S-101b…d `leanui.js`, `ledgerui.js`, `cycleLine`; fixed: B-157 the empty Cycles
  sheet's `<p>` in the `<ol>`, D-386). Open: 26 test files with `browserChecks` still run node checks only (or their
  own runner) when run alone; move them to `runStandalone` when next touched.
- Continues in `04-Roadmap-9.md` (audit 324 on).
