# Audit evidence — 1 January 2027

This folder was saved **before** any site or metadata changes. Git history was not rewritten.

## Baseline

- Default branch: `master`
- HEAD at capture: see `HEAD.txt`
- Capture date: 1 January 2027 (UTC)
- Production Firestore was **not** exported or modified. A read-only export, including document update times, is a manual step for the owner.

The owner’s Vercel Analytics screenshots were described in the request but were not present as files in this workspace, so they are not stored here.

## Live sites checked on 1 January 2027

| URL | Host | Still resolves | Notes |
| --- | --- | --- | --- |
| https://electiontracker12.netlify.app | Netlify | Yes | GitHub homepage of `Tayebbb/Bangladesh-Election-Tracker` |
| https://bdelection.live / https://www.bdelection.live | Vercel | Yes | Apex redirects to `www` |
| https://bangladesh-election-tracker.vercel.app | Vercel | Yes | Same HTML hash as `www.bdelection.live` |

Saved files:

- Raw HTML and response headers in `live/`
- Hydrated DOM after JavaScript in `live/*.rendered.html` where capture completed
- Screenshots in `screenshots/`
- Extracted metadata in `metadata/extracted-metadata.json`

### Shared findings on all three live deployments

- `<meta name="author" content="Bangladesh Election Commission">`
- No visible “unofficial” notice or disclaimer
- No per-figure source labels on the homepage figures
- Initial HTML (before or without completed hydration) showed `Last updated: Just now`

### After JavaScript loaded

- Netlify homepage: 214 declared, BNP Alliance 153, Jamaat-e-Islami NCP Alliance 55, Others 6, turnout 13.5%. `Last updated: 322 days ago`. No unofficial notice. No per-figure sources.
- `www.bdelection.live`: same seat totals after hydration, `Last updated: 322 days ago`, **plus** a non-dismissable overlay labelled “Official Declaration” stating BNP won 151+ seats and that “This result is based on declared constituency results from the Election Commission of Bangladesh.”
- `bangladesh-election-tracker.vercel.app`: screenshot shows the same Official Declaration overlay. The dumped DOM timed out before hydration finished, so that dump still shows the pre-hydration `Just now` / 0 declared state. The two Vercel URLs returned identical HTML (`sha256 4016aeeb…`).

## Wayback Machine, 11–14 February 2026

CDX queries are recorded in `wayback/cdx-results.json`.

- `electiontracker12.netlify.app`: **no captures**
- `bangladesh-election-tracker.vercel.app`: **no captures**
- `bdelection.live`: **two captures** on 12 February 2026 at 13:19:49 and 13:19:52 UTC (19:19 Bangladesh time)

Saved Wayback HTML for those two captures is identical. In that election-night capture:

- Author metadata: `Bangladesh Election Commission`
- No “unofficial” notice or disclaimer
- No per-figure source
- Visible line: `Last updated: Just now`
- Captured body showed Declared 0 / 0% turnout. That matches the pre-hydration empty state. Contemporary public posts that evening discussed live leading figures on `bdelection.live`, so this capture should **not** be treated as proof of the fully hydrated election-night dashboard.
- The Official Declaration overlay was **not** in this 13:19 UTC capture. That overlay was added later the same day in `Rafi12234/Bangladesh-Election-Tracker` (commits `c6f74ae` at 19:42 UTC and `3c0b3a5` at 19:46 UTC).

Headless Chrome could not replay the Wayback page; the saved HTML is the usable record. The failed playback screenshot is kept as `screenshots/wayback-bdelection.live-20260212131949-playback-failed.png`.

## Which repo served which deployment

- `Tayebbb/Bangladesh-Election-Tracker` GitHub homepage is `https://electiontracker12.netlify.app/`. The Netlify HTML matches this repo’s current UI (no VictoryPopup).
- `Rafi12234/Bangladesh-Election-Tracker` is a **separate public repository**, not marked as a fork. Its GitHub homepage is `https://www.bdelection.live/`. Default branch `master` HEAD is `3c0b3a53a4d9d79353e6a81278134f3e4c78bdce`. That repo contains `components/VictoryPopup.tsx`, which is the overlay currently served on both Vercel URLs.
- Therefore the live Vercel deployments (`bdelection.live` and `bangladesh-election-tracker.vercel.app`) currently come from **Rafi’s repository**, not from this `Tayebbb` repository’s current `master`. A fix merged only here will not change those Vercel sites until they are redeployed from the corrected code.

## What this capture does not prove

- Whether `Tayebbb/Bangladesh-Election-Tracker` was already public on election night. It is public now; it was created on 6 February 2026. A 10 February 2026 branch is named `copilot/make-repo-public`. Exact visibility at 12 February 2026 needs the GitHub audit log.
- Whether anyone outside the team wrote to Firestore. That needs Auth logs and a read-only export.
- Where the typed-in figures came from. The code has no source field for results.
