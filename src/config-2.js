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
