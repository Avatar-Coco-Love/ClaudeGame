// S-96a (D-326): Version History's data. The archived changelog parts, newest first (history.cjs checks this list
// against docs/archive), and each minor's milestone name, one line per minor (D-046 / D-108: minor = milestones shipped).
export const HISTORY_PARTS = [
  'changelog-v1.40.378-v1.40.381.md', 'changelog-v1.40.376-v1.40.377.md', 'changelog-v1.40.372-v1.40.375.md', 'changelog-v1.40.370-v1.40.371.md', 'changelog-v1.40.368-v1.40.369.md', 'changelog-v1.40.366-v1.40.367.md', 'changelog-v1.40.364-v1.40.365.md', 'changelog-v1.39.362-v1.39.363.md', 'changelog-v1.38.360-v1.39.361.md',
  'changelog-v1.37.358-v1.38.359.md',
  'changelog-v1.36.356-v1.37.357.md',
  'changelog-v1.35.354-v1.35.355.md',
  'changelog-v1.35.352-v1.35.353.md',
  'changelog-v1.35.350-v1.35.351.md',
  'changelog-v1.35.348-v1.35.349.md',
  'changelog-v1.35.346-v1.35.347.md',
  'changelog-v1.35.344-v1.35.345.md',
  'changelog-v1.35.340-v1.35.343.md',
  'changelog-v1.35.338-v1.35.339.md',
  'changelog-v1.35.334-v1.35.337.md',
  'changelog-v1.35.331-v1.35.333.md',
  'changelog-v1.33.325-v1.34.330.md',
  'changelog-v1.31.312-v1.33.324.md',
  'changelog-v1.29.300-v1.30.311.md',
  'changelog-v1.28.292-v1.29.299.md',
  'changelog-v1.27.285-v1.28.291.md',
  'changelog-v1.25.280-v1.27.284.md',
  'changelog-v1.25.276-v1.25.279.md',
  'changelog-v1.25.272-v1.25.275.md',
  'changelog-v1.24.264-v1.24.271.md',
  'changelog-v1.24.260-v1.24.263.md',
  'changelog-v1.23.252-v1.24.259.md',
  'changelog-v1.21.238-v1.22.251.md',
  'changelog-v1.21.226-v1.21.237.md',
  'changelog-v1.21.216-v1.21.225.md',
  'changelog-v1.21.212-v1.21.215.md',
  'changelog-v1.21.208-v1.21.211.md',
  'changelog-v1.20.199-v1.20.207.md',
  'changelog-v1.19.191-v1.19.198.md',
  'changelog-v1.18.186-v1.19.190.md',
  'changelog-v1.17.181-v1.18.185.md',
  'changelog-v1.16.171-v1.17.180.md',
  'changelog-v1.15.161-v1.15.170.md',
  'changelog-v1.14.151-v1.14.160.md',
  'changelog-v1.14.141-v1.14.150.md',
  'changelog-v1.13.131-v1.14.140.md',
  'changelog-v1.13.125-v1.13.130.md',
  'changelog-v1.12.121-v1.13.124.md',
  'changelog-v1.12.118-v1.12.120.md',
  'changelog-v1.12.116-v1.12.117.md',
  'changelog-v1.12.111-v1.12.115.md',
  'changelog-v1.12.107-v1.12.110.md',
  'changelog-v1.11.99-v1.11.106.md',
  'changelog-v1.11.92-v1.11.98.md',
  'changelog-v1.10.82-v1.10.91.md',
  'changelog-v1.9.76-v1.9.81.md',
  'changelog-v1.8.66-v1.8.75.md',
  'changelog-v1.7.59-v1.7.65.md',
  'changelog-v1.5.43-v1.6.58.md',
  'changelog-v1.4.38-v1.5.42.md',
  'changelog-v1.4.30-v1.4.37.md',
  'changelog-v1.4.23-v1.4.29.md',
  'changelog-v1.2.16-v1.2.22.md',
  'changelog-v1.2.11-v1.2.15.md',
  'changelog-v1.0.0-v1.1.10.md',
  'changelog-v0.4.59-v0.4.64.md',
  'changelog-v0.4.54-v0.4.58.md',
  'changelog-v0.2.48-v0.2.53.md',
  'changelog-v0.2.43-v0.2.47.md',
  'changelog-v0.2.39-v0.2.42.md',
  'changelog-v0.2.34-v0.2.38.md',
  'changelog-v0.1.27-v0.1.33.md',
  'changelog-v0.1.22-v0.1.26.md',
  'changelog-v0.1.17-v0.1.21.md',
  'changelog-v0.1.10-v0.1.16.md',
  'changelog-v0.1.1-v0.1.9.md',
];

export const MINOR_NAMES = {
  '1.0': 'M5 Spires and the ending',
  '1.1': 'M6 Surge depth',
  '1.2': 'M7 Temporary upgrades',
  '1.4': 'M9 Echo',
  '1.5': 'M10 World and rings',
  '1.6': 'M11 Economy',
  '1.7': 'M12 Enemies and tools',
  '1.8': 'M13 Events and puzzles',
  '1.9': 'M14 Bosses',
  '1.10': 'M15 The Nexus reaches out',
  '1.11': 'M16 Echo minds',
  '1.12': 'M17 Hunters',
  '1.13': 'M18 Feats',
  '1.14': 'M19 Feint',
  '1.15': 'M20 Weave',
  '1.16': 'M21 Gel',
  '1.17': 'M22 Geode',
  '1.18': 'M23 Chord',
  '1.19': 'M24 Seep',
  '1.20': 'M25 Bolide',
  '1.21': 'M26 Temper',
  '1.28': 'M34 Hallmark', // D-426: ships with S-105d2
  '1.30': 'M36 the Antipode', // D-443: ships with S-107d
  '1.31': 'M37 the World code', // D-446: ships with S-108b
  '1.33': 'M39 the world link', // D-458: ships with S-110b
  '1.34': 'M40 the goal said', // D-462: ships with S-111b
  '1.40': 'M46 the second hour, said', // S-119b closes it
  '1.39': 'M44 light roads', // S-117c closes it
  '1.38': 'M42 the steady glow', // D-507: closes with S-113c, before M44
  '1.37': 'M45 old works and the Wanderer', // D-500: closes with S-118b, before M44
  '1.36': 'M43 the Log and the living Nexus', // D-499: closes with S-116b
  '1.35': 'M41 the way out', // D-467: ships with S-112b
  '1.32': 'M38 the world remembered', // D-452: ships with S-109b
  '1.29': 'M35 Launch prep', // D-433: ships with S-106c
  '1.27': 'M31 Seam', // D-406: ships with S-102d after M33
  '1.26': 'M33 Tutorial', // D-416: ships with S-104d2
  '1.25': 'M32 Triad', // D-394: ships with S-103d
  '1.24': 'M30 Ledger',
  '1.23': 'M29 Leanings',
  '1.22': 'M28 Knot', // Audit 304 (B-154, D-368): was 'M27 Store readiness'; D-357: a minor follows ship order
};
