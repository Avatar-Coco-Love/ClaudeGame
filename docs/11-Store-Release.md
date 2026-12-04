# 11 — Store release: owner steps, Play forms, release flow (M27, D-322…D-327)

Sessions build everything in the repo (`07-Build-Specs-37/38.md`). The steps below need the owner's own accounts,
money or identity, so only the owner can do them. Play's rules move: each session that touches the store re-reads
Google's current Play Console help before acting on a number here (written 2026-12, session 266).

## Only the owner can do these (in order)
1. **Answer Q-067** (domain for asset links): buy a domain (~$10–15 a year) and point it at Pages, or create the empty
   repo `avatar-coco-love.github.io`. Also confirms the app's package id (permanent once uploaded).
2. **Answer Q-068** (where feedback / telemetry go): create the account named there and deploy the endpoint script the
   session writes (`tools/endpoint/`), then paste its URL in chat or `docs/inbox/`.
3. **Play Console developer account:** $25 once, Google account, government ID verification, a contact email and
   phone; a personal account is enough. New personal accounts must run a closed test (steps 7–8) before production.
4. **Create the app** in Play Console ("Lumen Core", game, free), opt into Play App Signing, and send the session the
   app-signing SHA-256 fingerprint (Setup → App signing) for `assetlinks.json`.
5. **Upload key:** run `keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000`
   on your own computer, keep it backed up, and add repo secrets `ANDROID_KEYSTORE_B64` (base64 of the file),
   `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_PASSWORD`. Optional: a Play service account JSON as
   `PLAY_SERVICE_ACCOUNT_JSON` lets the workflow upload builds itself (else you upload each `.aab` by hand). The build:
   Actions → "Android app (manual)" → Run workflow; the `.aab` is the run's artifact (S-96d; without the secrets it stops).
6. **Forms in Play Console** (sessions draft the answers below; you paste and submit): store listing (`store/listing.md`
   + `store/` images), privacy policy URL (`…/privacy.html`), app access (everything, no login), ads (none),
   content rating (IARC questionnaire), target audience, data safety, government / news / health: not applicable.
7. **Recruit testers first (D-332):** aim for ~15–20 (above Play's minimum, so drop-outs don't reset the 14-day clock).
   A Google Group as the tester list, a join link from the live site and from communities, friends; tester-swap
   communities as a fallback. Start step 8 only once they have joined.
8. **Closed test:** at least 12 testers (Google accounts, opted in by link) for 14 days in a row, then apply for
   production access (Play asks what you tested and learned; the session drafts it from `09`).
   When you get to steps 7–8, a session guides you through the whole process step by step, after first checking
   Google's current rules (tester count, days, the production form).
9. **Roll out to production.** Later, only if D-324's supporter purchase is built: a payments profile.

## Draft answers for the forms
- **Target audience:** 13+ (leaning; a kids' audience adds the Families policy to telemetry and the feedback link).
- **Content rating:** no violence against people (abstract shapes), no chat, no purchases at launch, no location.
- **Data safety:** no data collected or shared with feedback and telemetry off. With S-96e live: "App activity" and
  "App info and performance" (crash logs, diagnostics), optional, not shared, encrypted in transit, deletable by the
  user in the app; no personal info, no device or other ids beyond a random install id the user can erase. Feedback
  sent through the endpoint: "Other user-generated content", optional. Opening a GitHub issue leaves the app (GitHub's
  own policy applies).
- **Account deletion:** not needed (no accounts). In-app "Delete all game data" (S-96c) covers local data.

## Release flow once live
- Web and app update together: merge to `main` → Pages → players (D-323). The wrapper is rebuilt (`android.yml`, new
  `versionCode`) only for Play's yearly target-API rule, a name or an icon change: a roadmap watch item.
- After production opens, `/beta/` takes `main` and `/` follows a `stable` branch moved by Audit sessions (D-327).
