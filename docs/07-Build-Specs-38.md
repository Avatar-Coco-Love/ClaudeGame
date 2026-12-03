# 07 — Build Specs, part 38: M27 Store readiness — telemetry, the Android app, the listing (session 266, D-322)

Continues `07-Build-Specs-37.md` (S-96a…c first). S-96d waits on nothing; S-96e waits on Q-068 (the endpoint);
S-96f / g wait on Q-067 (the domain) and the owner's Play Console account (`11-Store-Release.md`). A slice whose
answer hasn't come is skipped, not stubbed: the next unblocked one is built (or the session runs its rotation type).

## S-96d — Store package files in the repo (no owner answer needed)
- `manifest.webmanifest`: `"id": "./"`, `"display_override": ["fullscreen"]`, `"screenshots"` (2 phone shots from
  S-96g once made), `"categories": ["games"]`. `android/twa-manifest.json` (Bubblewrap config): name / launcher name
  "Lumen Core", theme + background `#03040c`, `display: fullscreen`, `orientation: default`, icon + maskable icon,
  `enableNotifications: false`, `fallbackType: customtabs`, host / start URL as placeholders until Q-067.
- `.github/workflows/android.yml` (`workflow_dispatch` only, D-323): JDK 17 + Android SDK, `npx @bubblewrap/cli@<pinned>
  build` non-interactive, signing from secrets `ANDROID_KEYSTORE_B64` / `ANDROID_KEYSTORE_PASSWORD` /
  `ANDROID_KEY_PASSWORD`; uploads the `.aab` as a run artifact. Without the secrets it stops with one clear line.
- `tests/store.cjs` (node): the manifest parses, icons exist at their sizes, twa-manifest names match the web
  manifest, `versionCode` only ever rises (compared with the file at `origin/main` when present).

## S-96e — Opt-in telemetry (waits on Q-068; D-325)
- **Switch:** Settings row "Share anonymous play data" (off; `settings.telemetry` false) with "What's sent" expanding
  the event list in plain words. Turning on makes `settings.installId` (16 random bytes, hex, `crypto.getRandomValues`);
  turning off erases it and drops the unsent batch. Hidden while `TELEMETRY_URL` (config) is empty.
- **Events** (`TELEMETRY_EVENTS` in `src/telemetry.js`, schema `v: 1`): `session` (version, size, mode, graphics tier,
  viewport class S/M/L, touch, minutes), `ring` (first reach of a ring: ring, play minutes), `death` (ring, mode,
  cause kind), `goal` (feat / spire / ending id), `perf` (median + 95th frame ms a session), `error` (message,
  file:line, ≤ 300 chars). No seed, no free text, no timestamps finer than the day, nothing before the switch is on.
- **Send:** batch in memory (≤ 50 events), `fetch(TELEMETRY_URL, {method:'POST', keepalive:true})` on page hide and
  at most every 5 min; a failure drops the batch (no disk queue, D-325). No cookies, no other hosts.
- **Delete my data:** button beside the switch → POST `{op:'delete', id}`; "Deleted" then the id is erased, or
  "Couldn't reach the server — try again" and the id is kept. Feedback (S-96b) gains "Send" through the same endpoint
  (default when set; optional downscaled screenshot ≤ 200 KB), GitHub / Copy stay.
- **Endpoint source** in `tools/endpoint/` (per Q-068's answer, e.g. Apps Script `doPost` writing a Sheet row, never
  logging IP); the owner deploys it and pastes the URL into a chat / inbox note; the session sets `TELEMETRY_URL`.
- **Tests:** `telemetry.cjs`: off → no request in a 3-minute play run (route intercept); on → batches only listed
  events + fields; off again → id gone; delete flow both ways (mock 200 / 500). `privacy.cjs`: the page names every
  event and field in `TELEMETRY_EVENTS` (D-325's check).

## S-96f — The Android app: TWA build and asset links (waits on Q-067 + the owner's Play account; D-323)
- Set host / start URL / package id (Q-067) in `twa-manifest.json`; `/.well-known/assetlinks.json` at the domain root
  with the Play App Signing SHA-256 the owner copies from Play Console; run `android.yml`; owner uploads the `.aab` to
  internal testing (or `PLAY_SERVICE_ACCOUNT_JSON` enables an upload step to the internal track).
- Verify: `tools/assetlinks.cjs` fetches the live file and checks package + fingerprint; on a device (owner) the app
  opens without a URL bar, back closes panels then the app (S-96c), a save survives an app update.

## S-96g — Listing assets and text
- `tools/storeshots.cjs` (Playwright, dev tool): 6 phone screenshots 1080×1920 (title, Hearth mining, Surge fight,
  Kiln heat, big map, Nexus upgrades; seeded, HUD visible, no dev overlay), 2 tablet 1920×1200, a feature graphic
  1024×500 (a seeded cave scene + "Lumen Core" in the game's font; no other game's name or look), icon 512 from
  `icons/`. Output `store/` (not deployed). One look at each.
- `store/listing.md`: title ≤ 30 chars, short description ≤ 80, full ≤ 4000 (what you do, Drift and Surge as equals,
  no ads, no account, plays offline), release notes ≤ 500 from the top 05 entry. `store.cjs` checks the lengths.
- `/beta/` channel (D-327) is set up here only if production access is near; else it stays in `04` for that day.
