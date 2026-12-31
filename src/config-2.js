// Tunable constants, part 2: config.js reached 586 lines, so new blocks start here (S-92a). Same rule: every
// gameplay number lives in a config file, never inline.

// S-92a Bolides (M25, D-300, bolide.js): BOLIDE_COUNT a ring on every size ('bolide:' + k stream a site, chosen after
// the Seeps), centre ≥ BOLIDE_INSET cells inside the ring band, ≥ BOLIDE_GAP from every vault, Spire, gel pocket, chord
// centre, spring and each other, its 5×5 natural rock / ore as generated (BOLIDE_TRIES a site). The 3×3 is stamped open.
export const BOLIDE_COUNT = { veil: 2, deep: 2 }, BOLIDE_GAP = 10, BOLIDE_TRIES = 1000, BOLIDE_INSET = 4;
// The body (cells): radius BOLIDE_R (wider than a 1-cell gap), latched when the centres are ≤ PLAYER_R + R + BOLIDE_TOUCH px.
// Towed: a damped spring (BOLIDE_K 1/s², BOLIDE_DAMP 1/s; lag ≈ 2v/√K stays inside the slack at top Overdrive speed) to the
// point BOLIDE_LINE cells behind the core; thrust × BOLIDE_DRAG; past BOLIDE_TAUT cells the core is held. BOLIDE_DT_MAX: a
// long frame steps the spring at most this long.
export const BOLIDE_R = 0.7, BOLIDE_TOUCH = 2, BOLIDE_LINE = 1.5, BOLIDE_TAUT = 3, BOLIDE_DRAG = 0.8;
export const BOLIDE_K = 220, BOLIDE_DAMP = 30, BOLIDE_DT_MAX = 0.05;
// Banked once when its centre is inside NEXUS_RADIUS. S-92c (D-313, bolidrun): 30 ◆ + 6 ▲ / 40 + 12 paid ~6× the mine
// route's worth / min (a Veil trip, road and all, is ~12 s at the mid build), so ÷ 5. D-511: 6 + 1 / 9 + 2 was 0.76 / 0.65 of what a miner who
// banks its whole hold earns; worth 14 / 24 is 1.2 / 1.0 (Drift / Surge).
export const BOLIDE_PAY = { veil: { shard: 8, prism: 2 }, deep: { shard: 12, prism: 4 } };
// S-92b (D-310, bolideview.js): the bolide's hexagon, double outline and facet lines in BOLIDE_HUE (ember gold:
// ΔE ≥ 25 vs every ring fill / edge, the seep and the chord, colours.cjs; vs the ores by shape). BOLIDE_TURN rad/s while
// towed (none under reduced motion); the line at BOLIDE_LINE_A, BOLIDE_TAUT_A when taut.
export const BOLIDE_HUE = '#e8a468', BOLIDE_TURN = 0.8, BOLIDE_LINE_A = 0.35, BOLIDE_TAUT_A = 0.9;
// S-94a Temper veins (M26, D-312, temper.js): TEMPER_COUNT veins in the Kiln band (centre d ≥ Kiln r0 + TEMPER_INSET, corners
// count; a 256 / grown world only), each 4–6 T.TEMPER cells (a 4-connected blob in generated ROCK / DENSE), its centre
// ≥ TEMPER_GAP cells from every vault, Spire, Anomaly, lair and each other, every cell ≥ TEMPER_VENT cells (Chebyshev) from a
// vent; TEMPER_TRIES a site ('temper:' + k, D-025). A cell takes beam damage only while the core's heat ≥ TEMPER_HEAT
// (cold: × 0, the heat still rises: it is Kiln rock). TEMPER_HP not ring-scaled (the bolide rule). The last cell pays
// TEMPER_PAY at the vein's centre as forced pickups; broken cells drop nothing. Look: a dark ember fill, TEMPER_EDGE hot
// ember red (ΔE ≥ 39 under normal vision vs the Kiln fills / edges, Calx, BOLIDE_HUE; under protanopia 13 vs the Kiln rock
// edge, so S-94b1 adds a cross-hatch and colours.cjs checks it apart by shape, D-316).
export const TEMPER_COUNT = 6, TEMPER_GAP = 10, TEMPER_TRIES = 1000, TEMPER_INSET = 3, TEMPER_VENT = 3, TEMPER_CELLS = [4, 6];
// S-94c (D-328, temperrun.mjs): TEMPER_PAY cut 24 ⬟ + 20 ◆ → 1 ⬟ + 8 ◆ (worth 20): a vein ÷ Kiln mining worth / min 1.2 / 1.1.
export const TEMPER_HEAT = 0.5, TEMPER_HP = 2.4, TEMPER_PAY = { calx: 1, shard: 8 };
export const TEMPER_FILL = '#3a0e04', TEMPER_EDGE = '#ff4a1c';
// S-94b1 (D-316, temperview.js): within TEMPER_NEAR cells of a seen vein the heat arc shows ticks at the key; while the heat
// is at the key there, each standing cell gets a TEMPER_LIT outline pulsing every TEMPER_PULSE s (steady under reduced motion).
export const TEMPER_NEAR = 6, TEMPER_LIT = '#ffc080', TEMPER_PULSE = 1.6;
// S-94b2 (D-321): a cold hit keeps the hint up TEMPER_COLD_HOLD s after the beam leaves the vein.
export const TEMPER_COLD_HOLD = 0.4;
// S-96b (D-325): Feedback opens a prefilled GitHub issue (no backend). The URL stays ≤ FEEDBACK_URL_MAX chars; the text
// box holds FEEDBACK_TEXT_MAX. FEEDBACK_EMAIL '' hides the Email button until Q-068 names an address.
export const FEEDBACK_REPO = 'avatar-coco-love/ClaudeGame', FEEDBACK_URL_MAX = 7000, FEEDBACK_TEXT_MAX = 2000, FEEDBACK_EMAIL = '';
// S-99a Knots (M28, D-356, knot.js): KNOT_COUNT a ring on every size ('knot:' + k a site, chosen after the tempers), centre
// ≥ KNOT_INSET cells inside the ring band, every cell within KNOT_SEAL (Chebyshev: a 5×5) generated rock / ore, ≥ KNOT_GAP
// from every vault, Spire, Anomaly, lair, gel pocket, chord, spring, bolide, temper vein and each other (KNOT_TRIES a site).
// T.KNOT hp KNOT_HP, not ring-scaled: broken, it shatters (no pay). After a break within KNOT_NEAR (Chebyshev) of a live
// knot, its 8-connected solid region (not open, not woven) ≤ KNOT_ISLE cells frees it: KNOT_PAY at its cell.
export const KNOT_COUNT = { veil: 4, deep: 4 }, KNOT_SEAL = 2, KNOT_GAP = 8, KNOT_TRIES = 1000, KNOT_INSET = 3;
export const KNOT_HP = 6, KNOT_NEAR = 4, KNOT_ISLE = 9, KNOT_PAY = { veil: { shard: 2, prism: 1 }, deep: { shard: 3, prism: 2 } }; // S-99c (D-366): was 8◆+1▲ / 10◆+2▲ (knotrun: 1.6–1.9× the ring's mine)
// S-99b1 (D-361, knotview.js): a seen knot shows an interlaced loop (a square and a 45° square) in KNOT_EDGE pale ivory
// (colours.cjs: ΔE ≥ 28 vs the Veil / Deep fills and edges under the four visions; the chord, ores, bolide, temper by shape).
// S-99b2 (D-362): once ≥ KNOT_TIE_SHARE of the more-cut ring (d1 or d2) is open, each still-solid cell of it draws a tie
// mark at KNOT_LINE_A. A beam held on the knot ≥ KNOT_WARN_S straight ticks ≤ 1 / KNOT_TICK_S; the first such hold on a
// seen knot shows the hint for KNOT_HINT_S (unsaved).
export const KNOT_FILL = '#10182e', KNOT_EDGE = '#f8f8c8', KNOT_TIE_SHARE = 0.5, KNOT_LINE_A = 0.55;
export const KNOT_TICK_S = 0.3, KNOT_HINT_S = 5, KNOT_WARN_S = 0.08;
// S-100a Leanings (M29, D-371, lean.js): a New Cycle world (cycle ≥ 1) may lean one way: the player picks one of two
// seeded keys (or Plain) on the New Cycle card; that world holds `x` × its `family`'s sites a ring (one family a world).
export const LEANINGS = { knotted: { family: 'knot', name: 'Knotted', x: 2 }, resonant: { family: 'chord', name: 'Resonant', x: 2 },
  welling: { family: 'seep', name: 'Welling', x: 2 }, heavy: { family: 'bolide', name: 'Heavy', x: 2 },
  grained: { family: 'seam', name: 'Grained', x: 2 } }; // S-102d (M31, D-389): family 'seam', the code's key
export const LEAN_BLURB = { knot: 'twice the knots', chord: 'twice the chords', seep: 'twice the seeps', bolide: 'twice the bolides', seam: 'twice the seams' };
// S-102a Seams (M31, D-383 / D-387, seam.js): SEAM_COUNT a ring ('seam:' + k a site, chosen after the knots), a 4-connected
// path of SEAM_LEN cells with one right-angle bend (its index 2…len − 3), each path cell and 8-neighbour generated natural
// rock / ore of the ring, no other site's cell, ≥ SEAM_INSET inside the ring band, every path
// cell ≥ SEAM_GAP from every other site and seam cell (SEAM_TRIES a site). T.SEAM hp = the ring's dense rock (world.hpAt).
// A break in grain (an end, or a path neighbour already open) opens the cell, no yield; the last one pays SEAM_PAY there.
// A break out of grain snaps the seam: its cells left turn dense, no pay. SEAM_FILL / SEAM_EDGE: pale copper (colours.cjs).
export const SEAM_COUNT = { veil: 3, deep: 3 }, SEAM_LEN = [7, 9], SEAM_GAP = 6, SEAM_TRIES = 4000, SEAM_INSET = 1; // D-387: gap 8 / inset 3 left Veil seams short
export const SEAM_PAY = { veil: { shard: 5, prism: 5 }, deep: { shard: 8, prism: 7 } }; // S-102c (D-390): was 3◆+1▲ / 4◆+2▲ (seamrun: pay 0.38–0.43× the ring's mine); D-511: 5◆+4▲ / 7◆+6▲ (0.98 / 0.78)
export const SEAM_FILL = '#3a2616', SEAM_EDGE = '#f0b080';
// S-102b (seamview.js): the open front's caps pulse at SEAM_PULSE_HZ; a beam held ≥ SEAM_WARN_S straight on an out-of-grain
// seam cell ticks ≤ 1 / SEAM_TICK_S (the knot's warn rule, D-361; a graze stays quiet, D-362). In grain: never.
export const SEAM_WARN_S = 0.08, SEAM_TICK_S = 0.3, SEAM_PULSE_HZ = 1.2;
// S-103a the Triad (M32, D-393, triad.js): a Heart (one cell) and three Nodes at TRIAD_R cells round it, turning TRIAD_SPIN
// rad / s. The Heart steps one open cell per TRIAD_STEP_S (× TRIAD_BARE_MUL while bare), never more than TRIAD_LEASH cells
// (Chebyshev) from the Crucible's lair centre nor out of its ring. A Node takes beam damage only while no tether links it
// (rock on the line between two Nodes severs theirs); TRIAD_NODE_HP. A fallen Node re-forms after TRIAD_KNIT_S while the
// other two link; all three down bares the Heart (TRIAD_HEART_HP) and they return one per TRIAD_KNIT_LONG_S. It rises
// TRIAD_RISE_S after the core comes within BOSS_WAKE_R of the lair centre (both bosses down); away > 2 × BOSS_WAKE_R for
// TRIAD_RESET_S it heals whole and walks home. Drift: a linked tether over the core shoves + TRIAD_HEAT, once per
// TRIAD_TETHER_CD_S a tether. TRIAD_RGB pale violet (colours.cjs). Loot once.
export const TRIAD_R = 2.5, TRIAD_SPIN = 0.25, TRIAD_STEP_S = 0.9, TRIAD_BARE_MUL = 0.6, TRIAD_LEASH = 24;
export const TRIAD_NODE_HP = 12, TRIAD_HEART_HP = 210, TRIAD_KNIT_S = 4, TRIAD_KNIT_LONG_S = 7, TRIAD_RISE_S = 2, TRIAD_RESET_S = 20;
export const TRIAD_HEAT = 0.15, TRIAD_TETHER_CD_S = 1.5, TRIAD_NODE_R = 9, TRIAD_HEART_R = 11;
// S-103b Surge form: the Heart steps toward the core (downhill) every TRIAD_STEP_S × TRIAD_SURGE_STEP, one cell short of it;
// a linked tether over the core hits TRIAD_TETHER_DMG + knockback once per TRIAD_TETHER_CD_S (flashing its last
// TRIAD_TETHER_TELL_S); an unlinked Node fires an ember every TRIAD_EMBER_S (first shots TRIAD_EMBER_STAGGER s apart).
export const TRIAD_SURGE_STEP = 0.85, TRIAD_TETHER_DMG = 10, TRIAD_TETHER_TELL_S = 0.4, TRIAD_EMBER_S = 3, TRIAD_EMBER_STAGGER = 1;
export const TRIAD_RGB = '230, 200, 255', TRIAD_HUE = '#e6c8ff', TRIAD_LOOT = { shard: 120, prism: 40, calx: 24 };
// S-103c1 (D-396, D-400): every boss reads as a boss. Engaged = a live Crucible / Gyre within BOSS_WAKE_R cells of the
// core (both modes), or the risen Triad within TRIAD_ENGAGE_R cells of its Heart (2 × BOSS_WAKE_R, its reset reach): the banner (bossbar.js) shows its
// name and one health bar, and the music plays MUSIC_BOSS: a low pulse in the boss ring's key (root × 2^octave, sine +
// a triangle fifth, lowpassed, its level beating at pulseHz), in over inS, out over outS, under the boss sting. The body
// outline (boss.js drawBossOutlines, over the darkness): a pale line BOSS_OUTLINE[ring] (the Kiln's orange is ΔE 21 to its
// rock edge under tritanopia; colours.cjs) in a BOSS_RGB halo, breathing every BOSS_OUTLINE_S.
export const TRIAD_ENGAGE_R = 20, BOSS_OUTLINE = { 3: '#78ffc8', 4: '#ffecc8' }, BOSS_OUTLINE_S = 2.4;
export const MUSIC_BOSS = { gain: 0.1, octave: 0, fifth: 0.3, lowpassHz: 320, pulseHz: 1.25, depth: 0.7, inS: 0.8, outS: 1.6 };
// S-103c2 the Triad's own reads: MUSIC_HEART, the Heart-bare tone (music.js `held`, the rumble's drone shape): held while
// all three Nodes are down, at the rumble's ceiling (≤ -45 dBFS per 50 ms), low only, in / out over rampS (gone ≤ 1 s).
export const MUSIC_HEART = { gain: 0.08, hz: 87, triMix: 0.3, lowpassHz: 260, wobbleHz: 1.6, wobble: 0.3, rampS: 0.4, air: [6, 0.3] }; // `air`: see MUSIC_WANDER (B-213: a phone played −91 dBFS of it, now −60)
// S-104a the Tutorial (D-407, tutorial.js): a fenced 160 arena, never saved. TUT_R: bedrock ring radius (cells, a band
// TUT_BAND wide so no diagonal gap); TUT_CHAMBER: world.js's open chamber; TUT_VEIN: crystal cells (≥ 8 ◆ at min yield 1).
export const TUT_SIZE = 160, TUT_R = 14, TUT_BAND = 1.5, TUT_CHAMBER = 6.5, TUT_VEIN = 8, TUT_LESSONS = 6;
export const TUT_MOVE = 3, TUT_MINE = 3, TUT_SHARDS = 8; // lesson goals: cells moved, cells mined, ◆ carried / banked
export const TUT_GLITCH_AT = 12.5; // S-104b: lesson 6's Glitch, cells from the Nexus (the lane's outer end, inside TUT_R)
export const TUT_GATE_S = 45, TUT_LESSON_MAX_S = 30; // S-104d2 tutorialrun gate: median game time, any one lesson (D-416)
// S-105a the Hallmark (M34, D-419, hallmark.js): a leaning world's doubled family, every site spent well. HALL_FAMS: family →
// [its sites' key on Game, the done state, the lost state (null: cannot be lost)]; a seep's state is its wake (1 = woken).
// HALL_WORDS: the toasts' words ("Hallmark: every seam cut clean" / "Hallmark lost: a seam snapped").
export const HALL_FAMS = { knot: ['knots', 1, 2], chord: ['chords', 1, 2], seam: ['seams', 1, 2], seep: ['seeps', 1, null], bolide: ['bolides', 1, null] };
export const HALL_WORDS = { knot: ['every knot freed', 'a knot shattered'], chord: ['every chord resolved', 'a chord fell silent'],
  seam: ['every seam cut clean', 'a seam snapped'], seep: ['every seep woken', null], bolide: ['every bolide banked', null] };
// S-105b (D-422): in a leaning world the map draws its family's unseen live sites too, the same glyph at this alpha.
export const HALL_DIM = 0.35;
// S-105d2 (D-426): the hallrun gate's bound on the median minutes from a mid build to a leaning world's last site spent.
export const HALL_GATE_MIN = 40;
// S-106b1 (D-430), S-114b (D-476): a dense cell's mark, so dense never rests on colour against rock: diagonal hatch lines in
// its edge colour, `gap` px apart, that run on from cell to cell (a texture, as in a section drawing), never one sign per
// cell: players read the old corner ticks as ore. Painted once per chunk (terrain.js), every ring. CELL / gap is whole.
export const DENSE_MARK = { gap: 8, width: 1.5, alpha: 0.4 };
// S-107a the Antipode (M36, D-434 / D-435, anti.js): under the Gyre's lair (256 worlds), it rises once the Gyre is down and the
// core comes within BOSS_WAKE_R of the lair centre C (after ANTI_RISE_S). Intent I = C − ANTI_K × (P − C), P the core; it moves
// to I at ANTI_SPEED px/s through open cells only (a body of ANTI_BODY_R px). Pinned (I in a solid cell, stopped ≥ ANTI_PIN
// cells short; D-440: 0.4, just over the body's 0.375 cell, so any I in rock with the body stopped pins it): its shell opens and the beam hurts it (ANTI_HP); unpinned, 0. Pinned, it bores the first solid cell toward I
// every ANTI_BORE_S (rock / dense / woven / ore (S-107e, D-445), no yield; never past ANTI_R cells Chebyshev of C). The core past ANTI_R + 2 cells:
// it walks back to C, shut; away > 2 × BOSS_WAKE_R for ANTI_RESET_S: at rest, whole. Drift form: a touch shoves (HURT_KNOCKBACK) +
// ANTI_HEAT, once per ANTI_TOUCH_CD_S, never damage. ANTI_RGB pale gold. Loot once (the Crucible's).
// Q-079 / D-437 (Audit 359): at each rise its rim re-forms: open cells further than ANTI_ROOM cells (Euclidean, cell centre)
// from C and within ANTI_R (Chebyshev) turn to rock, a doorway ANTI_DOOR cells either side of the bearing to the core kept
// (and any cell a body or a placed thing holds). ANTI_K 2: every spot in the round room mirrors into the rim, a pin ~5 cells off.
export const ANTI_ROOM = 3.5, ANTI_DOOR = 1.2;
// S-107d (D-443): ANTI_HP 150 → 240, the gate's tuning (time to down 0.79 / 0.80 min, 1.18 / 1.16× the Crucible's).
export const ANTI_K = 2, ANTI_SPEED = 150, ANTI_BODY_R = 12, ANTI_PIN = 0.4, ANTI_HP = 240, ANTI_BORE_S = 1.2, ANTI_R = 7;
// B-171 (D-444): pinned, the intent holds the pin point until the core's mirror moves ANTI_HOLD cell from it (or the bore opens it).
export const ANTI_HOLD = 0.5;
export const ANTI_RISE_S = 2, ANTI_RESET_S = 20, ANTI_HEAT = 0.15, ANTI_TOUCH_CD_S = 1.5, ANTI_RGB = '255, 226, 150';
export const ANTI_LOOT = { shard: 80, prism: 20, calx: 24 };
// S-107b Surge form, the mirrored beam: your held beam (not Weave) is cast back from I along the opposite direction, your reach,
// stopped by the first solid cell (pinned, I is in rock: buried). Drawn from the first frame (the tell); live after ANTI_LAG s;
// in Surge the core on a live line takes ANTI_BEAM_DPS per s (ticks of ANTI_BEAM_DPS × HURT_INVULN_S, the hurt grace). Pulse:
// the line shows while charging; each burst is answered by one return shot of ANTI_SHOT_DMG. Drift: drawn, never hurts.
export const ANTI_LAG = 0.3, ANTI_BEAM_DPS = 8, ANTI_SHOT_DMG = 4;
// S-107c1 (antiview.js): a bored cell keeps a pale-gold rim for ANTI_MARK_S; open, the shell's two plates part ANTI_PART px.
export const ANTI_MARK_S = 2, ANTI_PART = 5;
// S-113b (D-472): phone haptics, ms (a number, or a navigator.vibrate pattern). Same in both modes; Settings "Vibration".
// A cell broken buzzes at most once per HAPTIC_BREAK_GAP_MS (a Wide beam breaks several cells a frame).
export const HAPTICS = { break: 8, deposit: 15, upgrade: [30, 40, 30], hurt: 40, relit: [60, 50, 120] };
export const HAPTIC_BREAK_GAP_MS = 90;
// S-114b (D-476) the place ring (placemenu.js): B / ✦ held PLACE_HOLD_S opens it, its items PLACE_RING_PX from its middle; a
// point counts past PLACE_POINT_PX. The hint that names it goes once it was opened, or after PLACE_HINT_S of showing.
export const PLACE_HOLD_S = 0.25, PLACE_RING_PX = 84, PLACE_POINT_PX = 18, PLACE_HINT_S = 40;
// D-483 the beam's note (beamnote.js): after BEAM_NOTE_IN_S on a kind of cell never met, the hint slot says it for BEAM_NOTE_S, once ever.
// Shown less than BEAM_NOTE_READ_S (a sheet opened over it), it doesn't count as said (B-183).
export const BEAM_NOTE_IN_S = 0.12, BEAM_NOTE_S = 5, BEAM_NOTE_READ_S = 1.5;

// S-117a light roads (D-479, road.js): Beacons join up to ROAD_LINK cells apart (centre to centre; to the Nexus: from its ring); on
// a road that reaches the Nexus, within ROAD_W cells of the line, the core flies ROAD_SPEED × faster, eased over ROAD_EASE_S.
export const ROAD_LINK = 9, ROAD_SPEED = 1.4, ROAD_W = 1, ROAD_EASE_S = 0.3;
// S-117b road power (D-492, power.js): within POWER_R cells of a lit road node a Geode's clock runs GEODE_POWER × as fast, a Relay banks from
// RELAY_POWER_R cells, a Ward bolts every WARD_POWER_S, a Heat Sink cools SINK_POWER_R cells.
export const POWER_R = 4, GEODE_POWER = 1.5, RELAY_POWER_R = 4, WARD_POWER_S = 0.5, SINK_POWER_R = 7;
export const BEACON_PICK_R = 1; // B / ✦ within this many cells of a Beacon picks it up (under BEACON_GAP / 2, so never two)

// S-115a the Log (log.js): how often the live world is looked at for a kind newly met or done.
export const LOG_SCAN_S = 0.5;
export const FEINT_INK = '#b266ff'; // S-125: the Feint's name in the Log; its own violet (FEINT_RGB) is 3.5 : 1 on the sheet, too dark for text
// S-115b / S-123 the first meeting (hail.js, findcard.js): seconds of play between two cards (D-531), a foe this near (cells) holds one back,
// how long a first-done toast and the ring pulse last, how long a fresh card takes no answer,
// and the reach rings (D-493): their alpha, and how far outside its reach (cells) a Relay shows it to a core with cargo.
export const HAIL_GAP_S = 60, HAIL_FOE_R = 8, HAIL_S = 3.2, CARD_ARM_S = 0.6, REACH_A = 0.35, RELAY_REACH_A = 0.5, RELAY_REACH_NEAR = 3;

// S-116a (D-486, home.js): the ring at the edge of the Nexus's light (alpha), and how long banked home ore's streak flies.
export const HOME_RING_A = 0.3, HOME_STREAK_S = 0.45;

// S-118a1 old works (D-487, work.js), cells from the machine along the lane: `n` a ring, `len` the lane's length, `mid` how far out its
// middle lies, `posts` standing, `lay` missing (they stand by themselves once awake), `fall` the rockfall's rows. WORK_COURT: the
// court's radius; WORK_CLEAR: kept from every other site; WORK_WAKE_S: the machine's halves meet.
export const WORK = { veil: { n: 2, len: 18, mid: [28, 44], posts: [6, 18], lay: [12], fall: [] },
  deep: { n: 2, len: 26, mid: [52, 74], posts: [6, 25], lay: [12, 19], fall: [14, 15, 16] } };
export const WORK_PAY = { veil: { shard: 20, prism: 6 }, deep: { shard: 30, prism: 12 } };
// S-116b the Nexus asks (D-494, ask.js): ▲ on top of the asked site's own pay, and how long the hint slot says a new ask.
export const ASK_PAY = { veil: 2, beyond: 4 }, ASK_SAY_S = 8;
export const WORK_COURT = 4.4, WORK_CLEAR = 4, WORK_TRIES = 1200, WORK_WAKE_S = 0.8;

// S-118b the Wanderer (M45, D-495 / D-500, wander.js): a visit every WANDER_EVERY_S[0] + rand × [1] s of play (rng['wander']); it enters
// WANDER_IN cells from the core and flies WANDER_SPEED cells/s for WANDER_S s. Its path is planned whole: ≤ WANDER_TRIES headings (none clean: again in WANDER_RETRY_S), aimed to
// pass WANDER_PASS cells beside the core, then curving WANDER_CURVE rad a cell; it steers by looking WANDER_LOOK cells ahead, turns
// ≤ WANDER_TURN rad a cell, keeps WANDER_CLEAR cells from every site's cells and the Nexus ring + 3. Rock within WANDER_BORE cells of the
// line opens WANDER_LEAD cells before it. Within WANDER_NEAR cells for WANDER_KEEP_S in all, it leaves its ring's WANDER_PAY. A beam
// within WANDER_HIT cells of its middle for WANDER_HURT_S (a Pulse burst: at once) sends it away.
export const WANDER_EVERY_S = [420, 180], WANDER_IN = 14, WANDER_SPEED = 1.5, WANDER_S = 45, WANDER_NEAR = 6, WANDER_KEEP_S = 20;
export const WANDER_TRIES = 24, WANDER_PASS = 4, WANDER_LOOK = 9, WANDER_CURVE = 0.03, WANDER_TURN = 0.3, WANDER_CLEAR = 3, WANDER_NEXUS = 3;
export const WANDER_BORE = 1.1, WANDER_LEAD = 1.5, WANDER_HIT = 1.2, WANDER_HURT_S = 0.25, WANDER_FADE_S = 1.2, WANDER_RETRY_S = 5;
export const WANDER_PAY = [{ shard: 12 }, { shard: 16, prism: 3 }, { shard: 14, prism: 5 }, { shard: 14, prism: 5, tide: 1 }, { shard: 14, prism: 5, calx: 1 }]; // wanderrun: 24 ◆ / 30 / 33 worth paid 1.38 × the mining it takes the place of
// Its look (wanderview.js): radius WANDER_R cells, a light of its own WANDER_LIGHT cells; its bed (music.js `held`) fades in from WANDER_HEAR cells.
export const WANDER_R = 2, WANDER_LIGHT = 2.5, WANDER_HUE = '#ffc4de', WANDER_HEAR = 14;
// `air` (F-16, D-540): [× hz, level] of a thin voice at 587 Hz: without it a phone's speaker plays −92 dBFS of the bed, with it −60 (its music: −62).
export const MUSIC_WANDER = { gain: 0.08, hz: 73.4, triMix: 0.35, lowpassHz: 260, wobbleHz: 0.35, wobble: 0.35, rampS: 0.5, air: [8, 0.3] };

// S-113c (M42, D-501 / D-502). In Drift one touch of a Tracer or a Pincer takes at most TRACER_TAKE_HOLD × the hold's size in worth
// (hunter.js): 9 ◆ of a new hold's 20 slots; from a hold of 80 up TRACER_TAKE (config.js) is the smaller, so strong builds see no change.
export const TRACER_TAKE_HOLD = 0.43; // 0.45 until D-517; ≥ 34 / 80, or a mid build's thefts (huntrun) change too
// The reward gate (tools/pacerun.mjs): the greedy miner's longest wait between two upgrades in its first 15 min is ≤ PACE_GAP_MAX_S on
// ≥ PACE_SHARE of the seeds, ≤ PACE_GAP_MED_S on the median one; its last ◆-only row comes at ≥ PACE_OPEN_MIN_S; Drift ÷ Surge in PACE_BAND.
export const PACE_GAP_MAX_S = 180, PACE_SHARE = 0.85, PACE_GAP_MED_S = 165, PACE_OPEN_MIN_S = 45, PACE_BAND = [0.88, 1.12];

// F-6 (D-540): a star that can't be taken says why once, and again only after the core was this many cells away from it.
export const ANOMALY_AWAY = 2.5;

// S-117c set rock (M44, D-496 / D-504, weave.js): a cell woven within SET_R cells of a lit road node, more than SET_CLEAR from a Spire's or a
// lair's middle and on no road's line stays for good (T.SET, saved), at most SET_MAX a world; anywhere else it is an ordinary Weave.
export const SET_R = 4, SET_CLEAR = 12, SET_MAX = 160;

// S-119a the long way home (M46, D-505, haul.js): a hold that fills ≥ HAUL_FAR cells from the Nexus on HAUL_TRIPS trips names the Relay.
export const HAUL_FAR = 36, HAUL_TRIPS = 2;

// S-119b where new tools come from (M46, D-505, lumenline.js): the ● line comes once every shown Core Matrix row is at this level.
export const LUMEN_ROWS = 3;

// The core's turn (body.js `turnSlide`; S-121, D-520): held across by more than this share of the way in, it slides only the way it is held (B-194).
export const HELD_CROSS = 0.35;
// How far off a side tunnel a turn may be and still slide in, in cells: flying, and with the beam on (digging beside a gap stays put).
export const TURN_REACH = 1, TURN_REACH_DIG = 0.55;

// Arc's own upgrades (S-126, D-538), Research tab, paid in Lumen; level 0…2 a row. `arcStat(game, key)` (arclevels.js) is the only reader:
// n = jumps at once, cells = how far one reaches (Chebyshev for ore), share = a jump's damage × the ray's. Six jumps at ¾ made every other beam pointless.
export const ARC_LEVELS = {
  jumps: { name: 'Arc Jumps', desc: 'Jumps to more ore at once, from further away', stats: { n: [2, 3, 4], cells: [2, 3, 3] } },
  power: { name: 'Arc Power', desc: 'Each jump hits harder: its share of your Beam Power', stats: { share: [0.5, 0.625, 0.75] } },
};
export const ARC_LEVEL_COST = [20, 35]; // ● for level 1, level 2 (● 110 for both rows)
// A jump's line widens with Beam Power (its base levels): px of the white line, px of its glow.
export const ARC_LINE = [1, 2.5], ARC_GLOW = [3.5, 6];
// Its gate (tools/arcrun.mjs), a mid build in the Deep: Arc as bought ≥ ARC_BASE_MIN × Focus, fully upgraded inside ARC_BAND.
export const ARC_BASE_MIN = 1, ARC_BAND = [1.15, 1.35];

// Dim ore (S-127, D-526, oredim.js): how strongly an ore's gem is drawn by the rock between it and open floor: none, 1 cell, 2 or more
// (ORE_DEEP; there the cell itself looks like plain rock). The last one is also the ore's share of its cell's colour on the map.
export const ORE_DIM = [1, 0.7, 0.35], ORE_DEEP = 2;

// Thieves (S-128, D-537, mods.js): what beating one pays by the ring the core was in as it spawned (Hearth, Veil, Deep, Shoal, Kiln): each hunter
// (a Pincer each), a whole swarm once; not a Ward's kill (D-154), not a Gyre's motes. In Surge from THIEF_PAY_SURGE_RING out only.
export const THIEF_PAY = [{}, { prism: 2, shard: 2 }, { prism: 2, shard: 2 }, { tide: 2 }, { calx: 2 }], THIEF_PAY_SURGE_RING = 3;
// A Burrower comes to a core that stands still too, so 2 ⬟ for each made waiting on a Relay pay 0.80 of mining. It gives back what it bit instead, but for
// this share (rounded up, the best first).
export const BURROW_KEEP = 1 / 3;
// Its gate (tools/thiefrun.mjs), a mid build kept in one ring: Thieves ÷ calm in THIEF_BAND, Surge ÷ calm past the Deep ≥ THIEF_SURGE_MIN,
// standing still and shooting ≤ THIEF_STILL_MAX of mining.
export const THIEF_BAND = [0.95, 1.15], THIEF_SURGE_MIN = 0.92, THIEF_STILL_MAX = 0.5;

// Defend the Nexus (S-129, D-538, defend.js). Rank r (1 … DEFEND_RANKS): DEFEND_RAIDERS + r raiders in the first wave, one more in each later one,
// DEFEND_EVERY_S apart; hp and speed (× DEFEND_SPEED) of Glitch tier r − 1. DEFEND_TELL_S before a wave its ways in are marked.
export const DEFEND_RANKS = 5, DEFEND_WAVES = 3, DEFEND_RAIDERS = 3, DEFEND_EVERY_S = 1.5, DEFEND_TELL_S = 3, DEFEND_SPEED = 0.9;
// The pot by rank, worth 60, 75, 90, 105, 120 ◆, in DEFEND_PIECES pieces: a raider carries one off. Held with k pieces left it pays k / DEFEND_PIECES of each.
export const DEFEND_POT = [{ prism: 13, shard: 21 }, { prism: 17, shard: 24 }, { prism: 20, shard: 30 }, { prism: 23, shard: 36 }, { prism: 27, shard: 39 }], DEFEND_PIECES = 12;
// They start on open floor DEFEND_START steps from the Nexus ring, ≥ DEFEND_CLEAR cells from the core; one is in when its centre is DEFEND_GRAB px from the
// Nexus's. A cell in their way takes DEFEND_CUT_S to cut; one that gets nowhere for DEFEND_STALL_S (or lives DEFEND_LIFE_S) gives up, and its piece goes back.
export const DEFEND_START = [14, 22], DEFEND_CLEAR = 5, DEFEND_GRAB = 75, DEFEND_CUT_S = 3, DEFEND_STALL_S = 5, DEFEND_LIFE_S = 90;
// DEFEND_WAIT_S of play between two; out of the Nexus's light for DEFEND_AWAY_S and it is over.
export const DEFEND_WAIT_S = 240, DEFEND_AWAY_S = 10;
// Its gate (tools/defendrun.mjs): the share of raiders that did not get away with a piece. Rank 1 with a new build and bare hands ≥ DEFEND_FIRST; rank 2 the
// same way ≤ DEFEND_BARE, but with two Wards ≥ DEFEND_WARDED; rank 5 on a top build with four Wards ≥ DEFEND_TOP.
export const DEFEND_FIRST = 0.75, DEFEND_BARE = 0.5, DEFEND_WARDED = 0.9, DEFEND_TOP = 0.9;
