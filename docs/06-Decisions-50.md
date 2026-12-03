# 06 — Decisions log, part 50

Continues `06-Decisions-49.md` (part 49 left too little room for session 266's six entries; same rules: supersede, never
edit; list rejected alternatives). D-322 on.

## D-322 — Owner ask: M27 Store readiness, before any new gameplay milestone (session 266, `07-Build-Specs-37/38.md`) → v1.22
- Owner (chat): the game goes on Google Play eventually; first a detailed in-game feedback system, opt-in telemetry
  (off by default, anonymous, can be turned off and its data deleted), a Version History screen in Settings, and
  whatever else the store needs. The how is ours (D-119). M27 = S-96a…g, after S-94c closes M26 (D-181: one loop at a
  time) and the deferred Design session (Q-066); no new gameplay milestone starts before M27 ✅.
- Supersedes 01's "out of scope: telemetry or analytics, monetisation" for: opt-in telemetry (D-325) and a later
  cosmetic-only supporter purchase (D-324). Pillar served: none of play; the store is how players reach the pillars.
- Order: what works with no owner answer first (Version History, feedback without a backend, privacy page + back
  button + data delete), then telemetry (needs Q-068), then the package and listing (need Q-067 and the owner's account).
- Rejected: store work after more gameplay milestones (owner's order); one big PR (D-063); telemetry first (needs an
  answer we don't have; the slices that don't wait ship now).

## D-323 — Android: a Trusted Web Activity built with Bubblewrap, loading the live Pages site (session 266, S-96f)
- The Play app is a thin TWA wrapper around the deployed site, so merge to `main` → Pages deploy → players updated
  stays the whole release flow; the wrapper is rebuilt only for a target-API bump, the name or the icon.
- Bubblewrap runs only in a manual `android.yml` workflow (CI dev tool, never shipped, never in the game's files): the
  "no build steps" rule (CLAUDE.md) holds for the game. Digital Asset Links `/.well-known/assetlinks.json` must sit at the
  domain root, which `…github.io/ClaudeGame/` can't serve: Q-067 (custom domain vs an `avatar-coco-love.github.io` repo).
- Rejected: Capacitor (bundles the files: every update needs a Play review and a build step); a plain WebView wrapper
  (no Chrome engine updates, no installed-PWA storage); PWABuilder's hosted build (an outside site holds the signing).

## D-324 — Price: free, no ads; later a one-time cosmetic "supporter" purchase (session 266)
- Launch free with no ads. A later option, never at launch: one Play Billing purchase via the Digital Goods API that
  unlocks cosmetics only (a core trail / Nexus tint), never power, the same in Drift and Surge (D-002).
- Rejected: a ~$5 paid app (the game is free on the web; paid apps from unknown developers barely sell; Play never lets
  a paid app turn free→paid later, and a supporter purchase covers revenue); ads (clash with the neon look, cost a
  heavier data-safety form and privacy).

## D-325 — Feedback and telemetry: what is sent, how, and the off switch (session 266, S-96b / S-96e)
- Feedback (S-96b) needs no backend: a prefilled GitHub issue (label `feedback`, public: the form says so), Copy, and
  Email once Q-068 gives an address. Game details are opt-out per message, shown in full before sending.
- Telemetry (S-96e): off by default, turned on only in Settings (no first-run prompt), a random install id made when
  turned on and erased when turned off, a fixed event list (no free text, no IP kept, no device ids), batched on page
  hide; "Delete my data" asks the endpoint to drop that id's rows. Endpoint = Q-068; the slice waits for it.
- A check, not words: `privacy.html` must name every telemetry event and field (`privacy.cjs`).
- Rejected: Firebase / Google Analytics SDK (a runtime dependency, device ids, a heavy data-safety form); on by default
  with opt-out (owner said off); a consent dialog at first launch (a nag, and off needs no consent); storing unsent
  batches on disk (a queue to clean up for a nice-to-have).

## D-326 — Version History reads the changelog itself (session 266, S-96a)
- `docs/05` and `docs/archive/changelog-*.md` are already written for players (05's header rule), so the screen
  fetches them; `pages.yml` copies them into the site at the same paths. One source, no copied text to drift; a part list
  in `src/historyparts.js` is checked against `docs/archive` (`history.cjs`).
- Rejected: a hand-kept `history.js` (a second changelog to keep in step every PR); a build step that turns markdown
  into JSON (a build step); only the current part (players asked "what changed" across versions).

## D-327 — A `/beta/` channel when production opens (session 266, S-96g)
- Until production access, every player is a tester and `/` stays the one channel. When production opens, `main` deploys
  to `/beta/` (closed track's build starts there) and `/` deploys from a `stable` branch that an Audit session moves up
  to `main` by a merge PR once smoke passes and no B-xxx from the last five sessions is open.
- Rejected: a channel now (a lag and a second branch before anyone needs it); feature flags (code paths that rot); a
  second Pages repo for beta (two deploy flows to keep in step).
