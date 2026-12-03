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
// route's worth / min (a Veil trip, road and all, is ~12 s at the mid build), so ÷ 5: worth 9 / 15 (Deep ≈ 1.7× the way).
export const BOLIDE_PAY = { veil: { shard: 6, prism: 1 }, deep: { shard: 9, prism: 2 } };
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
