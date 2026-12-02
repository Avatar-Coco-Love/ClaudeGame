# Owner idea (2026-12-02): don't lose progress to see new content

**Owner's words (paraphrased):** when an update changes the game/map enough that a player must start a new journey to
see it, there should be an option to keep all upgrades and unlocks when regenerating the map. Players shouldn't lose
their hard work just to see an update. The owner leaves it to Claude whether and how this goes in; aspects Claude
doesn't like need not go in.

**Orchestrator's read (session 249, to settle as a decision):**
- Most updates already reach saves (format upgrades; generation only changes unexplored ground, D-022). The real case is
  the pre-256 world (`WORLD_SIZE_OLD` 160): it never gets Shoal / Kiln / outer vaults / Overdrive; today the title only
  names what it lacks (D-228), and New World wipes everything.
- Preferred: **grow an old world in place** — add the 256 profile's outer rings beyond the explored 160 border, keeping
  bank, upgrades, Research, map, Spires. Nobody has to choose between progress and content. Needs a feasibility check
  (centre / ring distances / seeded generation of the new area / save upgrade / perf / old explored data).
- Rejected as stated: carrying the full Core Matrix + Research into a fresh world. It flattens the early rings (the world
  economy ~2750◆ has nothing left to buy) and breaks "progression never unlocks the same thing twice" / D-062.
- Fallback only if growing is impractical: a fresh world that keeps knowledge-type layers (Research, Nexus) but resets the
  Core Matrix; records marked as carried.
- Output of this session: the decision (D-xxx, rejected alternatives), specs in `07` split into usable slices (D-139), the
  roadmap entry in `04`, and the next step in `02`.
