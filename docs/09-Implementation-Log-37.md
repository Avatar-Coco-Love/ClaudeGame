# 09 — Implementation Log, part 37

Continues `09-Implementation-Log-36.md` (part 36 at 7.5 KB after session 276). Newest last.

## Session 277 — Design: S-96 layers play-tested at phone sizes, S-96g split (v1.21.218, D-340, D-341)
- Played Settings → About, Version history, Feedback at 320×568, 568×320, 393×851 (touch): scrollWidth = width at
  all three, no page errors; About's 3 buttons wrap into 2 lines at 320 with delete small below; History reads at
  568×320 with ✕ in reach; Feedback's GitHub button sits one scroll down at 320×568 (fine). Shots seen.
- **B-147** (from S-96c2's handoff): after a reload with layers open, their history entries stay and the new page's
  stack is empty, so the title costs one dead back press per stale entry. Measured: Settings → 2 presses to leave,
  Guide + Feedback → 3. Goes to Debt; Audit 279 fixes it before the Play app (D-340).
- Keys row is hidden on a touch profile, so Keys view can't be part of a phone back path (as designed).
- Specs: S-96g → g1 (shots + listing, unblocked; feeds S-96d's manifest shots) and g2 (`/beta/`); S-96f's device
  check gains the B-147 case. Order d → audit → g1, then Debt while Q-067 / Q-068 wait (D-341). No feedback issues.

## Session 278 — Build: S-96d store package files (v1.21.219, D-342)
- `manifest.webmanifest` gains `id` "./", `display_override` fullscreen, `categories` games (`display` stays
  standalone as the fallback, `pwa.cjs` unchanged). No `screenshots` yet: S-96g1 makes them, `store.cjs` then checks them.
- `android/twa-manifest.json` (Bubblewrap): host / start URL / icons point at the Pages site, package id
  `app.lumencore.placeholder`; S-96f replaces all three once Q-067 is answered. versionCode 1.
- `.github/workflows/android.yml`: manual, secrets checked first (one `::error::` line), JDK 17 + SDK, Bubblewrap 1.27.0
  `update` then `build`, `.aab` uploaded, key file removed. Not run: no secrets yet; first real run is S-96f.
- `tests/store.cjs` (9 checks, in smoke): fails on the old code (no twa file, no manifest fields); versionCode 0 fails.
