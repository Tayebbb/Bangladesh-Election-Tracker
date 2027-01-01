# Investigation notes — facts from this repository and live captures

References are to `Tayebbb/Bangladesh-Election-Tracker` at `952e3737568aeac5d6a530ef9e0814b0f547ccca` unless another repo is named.

## 1. “Last updated: Just now”

**Not hardcoded as fixed text.** The homepage renders:

```517:520:components/ResultsSummary.tsx
      {/* Last updated */}
      <p className="text-center text-xs text-gray-400 dark:text-gray-500">
        Last updated: {getRelativeTime(summary.lastUpdated)}
      </p>
```

`getRelativeTime` returns `'Just now'` when the timestamp is less than 60 seconds old (`lib/utils.ts` lines 122–130).

The timestamp can still be **false**, because missing data is replaced with the current clock:

- `lib/firestore.ts` lines 478 and 493: `lastUpdated: data.lastUpdated?.toDate() || new Date()`
- `hooks/useElectionData.ts` lines 109–117: if the summary document is missing, the computed summary uses `lastUpdated: new Date()`
- Result rows do the same: `lib/firestore.ts` line 155: `updatedAt: (raw.updatedAt as Timestamp)?.toDate?.() || new Date()`

On 1 January 2027, curl/HTML of all three live sites showed `Last updated: Just now` in the initial document. After hydration, Netlify and `www.bdelection.live` showed `Last updated: 322 days ago`. So the line is not always stuck on “Just now”, but the first paint and any missing timestamp can show a false “Just now”.

The 12 February 2026 Wayback capture of `bdelection.live` also contains `Last updated: Just now`, in a body that still showed 0 declared seats. That capture is consistent with the pre-hydration fallback. It does not by itself prove what a fully loaded browser showed later that evening.

## 2. How results entered the database

The code path is manual admin entry, not a scraper.

- Hidden route: `app/admin9012/page.tsx` — Firebase Auth login, then `AdminPanel`
- `components/AdminPanel.tsx` collects vote counts and calls `saveResult`
- `lib/firestore.ts` `saveResult` writes `results/{constituencyId}` with `updatedAt` and `updatedBy`, then recalculates `summary/current`
- `scripts/reset-results.js` can delete results and reset the summary; it is not a results importer
- Result documents store `updatedBy` (admin uid) but **no source URL, screenshot, or outlet name**
- News articles have optional `sourceName`; result figures do not

There is no record in this repository of where the February 2026 numbers came from.

On Rafi’s separate repo, later election-night commits changed admin entry to “declare winner only (no vote input)” (`7dee346`, 12 February 2026 18:40 UTC). That change is **not** in this `Tayebbb` repository.

## 3. Secret admin URL, repo visibility, Firestore rules

`/admin9012` was in the public README from the initial commit:

- First added: `e8e9111` on 6 February 2026, Mohammed Tayeb, “Initial commit…”
- Also present after `3065219` on 6 February 2026
- Removed from README by Rafi in `a1c03d2` on 11 February 2026 12:40 +0600 (“update readme”)
- Restored in merge `25a0a44` on 11 February 2026 21:01 +0600
- Still present on `master` at capture, README line 126: `The admin panel is accessible only via the secret URL /admin9012`

On election night, 12 February 2026, this repository’s README contained `/admin9012`.

Repo visibility:

- GitHub: `Tayebbb/Bangladesh-Election-Tracker` is **public now**, created `2026-02-06T14:42:39Z`
- Branch `copilot/make-repo-public` exists, with commit `81c76cd` on 10 February 2026: “Remove hardcoded Firebase credentials to prepare for public repository”
- Exact public/private state at 12 February 2026 is **not proven** from git history alone

Rafi’s separate repo `Rafi12234/Bangladesh-Election-Tracker` is public now, created `2026-02-06T21:27:36Z`, and its current README still contains `admin9012`.

Firestore rules in this repo (`firestore.rules`, last changed `ff62b79` on 10 February 2026, unchanged on 12 February 2026):

- Public read of parties, constituencies, results, candidates, summary
- Writes require `isAdmin()`: signed-in user whose `adminUsers/{uid}` document has role `admin` or `data-entry`
- Result writes also validate fields and require `updatedBy == request.auth.uid`
- Knowing `/admin9012` is **not** enough to write, **if** the deployed rules match this file
- Deployed Firebase rules may differ from the repo file; that was not checked here
- Client UI currently treats any signed-in Firebase user as admin (`hooks/useAuth.ts` lines 22–30) without reading `adminUsers`. That is a UI check only. Writes still depend on deployed rules.

Whether anyone outside the team changed results on election night: **unknown**. Needs Firebase Auth logs and a read-only export.

## 4. Author metadata “Bangladesh Election Commission”

Comes from Next.js metadata in `app/layout.tsx`:

```24:28:app/layout.tsx
export const metadata: Metadata = {
  title: 'Bangladesh Election Tracker | Live Results',
  description: 'Real-time election results and seat counting for Bangladesh parliamentary elections. Track constituency-level results with interactive maps.',
  keywords: ['Bangladesh', 'Election', 'Results', 'Live', 'Parliamentary', 'Constituency'],
  authors: [{ name: 'Bangladesh Election Commission' }],
```

Added in the initial commit `e8e9111` on 6 February 2026 by Mohammed Tayeb. It was never corrected later in this repo. Live pages on 1 January 2027, and the 12 February 2026 Wayback capture, all emit `<meta name="author" content="Bangladesh Election Commission">`.

The same author string is still in `Rafi12234/Bangladesh-Election-Tracker` `app/layout.tsx`.

How the wrong name was chosen is not recorded in commit messages. The initial commit simply set that author.

## 5. 12 February 2026 “counting” / “fix counting” commits

These changed **display and stored winner fields**, not the vote totals themselves.

- `56e3d8e` “counting” (12 February 2026 18:32 +0600, Mohammed Tayeb): added status value `'counting'` to the Result type, and added a stub `lib/results.ts`.
- `0dc2433` “fix counting” (19:16 +0600): if a constituency was not marked completed, the detail page had been saying the leading party “wins”. The commit changed that label to “leading” unless status is `completed`. It also started saving the current leading party as `winnerPartyId` even when the result was not completed. Before that, `winnerPartyId` was stored only for completed results.
- `272769c` “counting issue” (19:23 +0600): when reading a result, if `winnerPartyId`, `totalVotes`, or margin were missing, compute the leader, total votes, and margin from the stored party vote map so the page could still show a leader during counting.

In plain words: during counting, the site was treating unfinished counts as wins and sometimes had no stored leader. These commits made unfinished counts show a leader, and filled in missing totals from the vote numbers already saved.

## Extra finding on the live Vercel sites

On 1 January 2027, both Vercel URLs show a site-wide overlay from `Rafi12234/Bangladesh-Election-Tracker` `components/VictoryPopup.tsx`: “Official Declaration”, BNP 151+ seats, and a claim that the result is based on Election Commission declarations. That overlay is not in this `Tayebbb` repository. It is still a public claim of official-source results, with no unofficial label.
