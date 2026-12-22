# Analytics API

Handoff notes for the creator analytics endpoints in `src/api/analytics.ts`.

The API is read-only. It serves pre-aggregated numbers from the generated history in `src/data/analytics.ts`, through the same `simulateNetwork` wrapper as the rest of `src/api` (400 to 600 ms latency, and it respects `FAILURE_RATE` in `client.ts`). Treat it like a remote service: call it from hooks, not directly from components, and handle loading and error states.

Nothing outside `src/api/analytics.ts` and this doc was changed. There are no hooks or screens yet; that part is yours.

---

## Things to know first

- **"Today" is 2026-11-03.** The history ends on the date of the newest post in the mock data. All ranges count back from there, not from the device clock. Don't use `new Date()` for range math.
- **Ranges are `'7d' | '30d' | '90d'`.** The history is 90 days long, so `90d` has no previous period. Every comparison field is `null` in that case.
- **Ranks: a lower number is better.** `change` on rank fields is already flipped, so **positive means the user climbed.** Don't negate it again.
- **Accuracy rank can be `null`.** A user needs 20+ picks before they're ranked on accuracy, the same rule as the Leaderboard tab.
- **Percentages are fractions.** `changePct: 0.125` means +12.5%. `engagementRate: 0.08` means 8%. Format them in the UI.
- **Creator vs. any user.** Only 30 users have creator analytics (the demo user `u001`, every verified user, then the most followed). Creator endpoints throw for anyone else. `fetchRankHistory` and `fetchLeaderboardMovers` work for all 160 users.
- **Dates are `YYYY-MM-DD` strings,** oldest first in every array.

---

## Endpoints

All functions are `async` and return plain objects. Import from `../api/analytics` (or `@/api/analytics`).

### `fetchCreators()`

Who has analytics. Sorted by followers, highest first.

```ts
CreatorSummary[]
{ userId, followers, subscribers, isVerified }
```

Use it for a creator picker, or to check whether the signed-in user has a dashboard (`creators.some(c => c.userId === userId)`).

### `fetchCreatorOverview(userId, range = '30d')`

The numbers for stat tiles. Every metric is a `MetricChange`:

```ts
{ current, previous, change, changePct }   // previous/change/changePct are null for 90d
```

| Field | Meaning |
| --- | --- |
| `followers`, `subscribers` | Level at the end of the range, compared with the end of the previous range |
| `newFollowers`, `newSubscribers` | Gained during the range (can be negative on a bad stretch) |
| `posts`, `likes`, `comments`, `shares` | Totals added during the range |
| `profileViews` | Total views during the range |
| `engagementRate` | (likes + comments + shares) / profile views for the range |
| `lifetime` | All-time `posts`, `likes`, `comments`, `shares` as of `to` |
| `from`, `to` | First and last day included |

`lifetime.posts` is an all-time count, so it's higher than the number of that user's posts in `posts.ts`. That's expected.

### `fetchCreatorTimeseries(userId, range = '30d')`

One point per day for charts.

```ts
{ userId, range, points: TimeseriesPoint[] }
```

Each point has `date`, the running totals (`followers`, `subscribers`, `totalPosts`, `totalLikes`, `totalComments`, `totalShares`), the same-day amounts (`newFollowers`, `newSubscribers`, `newPosts`, `newLikes`, `newComments`, `newShares`) and `profileViews`, plus the daily audience split (`engagementFromSubscribers`, `engagementFromFollowers`, `engagementFromNonFollowers`).

Use the running totals for growth lines and the `new*` fields for daily bars. Followers have a few viral spikes and some negative days, so test your chart's axis with both.

### `fetchRankHistory(userId, weeks = 13)`

Weekly leaderboard history for any user, oldest week first.

```ts
{
  userId,
  weeks: RankWeek[],          // weekEnding, points, picksMade, picksCorrect, accuracy, currentStreak, ranks
  movement: RankMovement[],   // one per board: points, accuracy, streak, correct
}
```

`ranks` is `{ points, accuracy, streak, correct }`, and accuracy can be `null`.

`movement` is the summary for rank-movement rows and arrows:

```ts
{ board, current, previous, change, best, worst }   // change > 0 = climbed since last week
```

`best` and `worst` cover only the weeks returned. For a rank-over-time chart, invert the y-axis so #1 is at the top.

### `fetchLeaderboardMovers(board, { limit = 5, weekEnding? })`

Biggest climbs and drops on one board compared with the week before. Defaults to the latest week.

```ts
{ board, weekEnding, comparedTo, climbers: LeaderboardMover[], fallers: LeaderboardMover[] }
LeaderboardMover = { userId, from, to, change }   // fallers have negative change
```

It returns user ids only. Get names and avatars from the existing `useUser(id)` hook. `weekEnding` has to be one of the weeks in the data, and it can't be the very first week.

### `fetchTopPosts(userId, { sort = 'likes', limit = 5 })`

The creator's best posts from the feed. `sort` is `'likes' | 'engagementRate' | 'impressions'`.

```ts
TopPost[]
{ post: Post, likesByDay: number[7], cumulativeLikes: number[7], impressions, engagementRate }
```

`post` is the real `Post` from the feed, so you can render it with `PostCard` or link to it. `likesByDay` covers the first week after posting and works as a sparkline. Many creators only have a few posts in the feed, so expect fewer than `limit` results and design an empty state.

### `fetchActivityHeatmap(userId)`

When the creator's audience is active.

```ts
{ userId, interactions: number[7][24], max, bestSlot: { weekday, hour, interactions } }
```

Weekday `0` is **Monday** and `6` is Sunday. Hours run `0` to `23`. Use `max` to scale cell colors. `bestSlot` answers "best time to post."

### `fetchSportBreakdown(userId)`

Pick volume and accuracy per sport, most picks first.

```ts
{ userId, sports: { sportId, picksMade, picksCorrect, accuracy, share }[] }
```

The totals match the user's `stats` in `users.ts`. `share` is the fraction of their picks, which suits a donut or stacked bar.

### `fetchAudienceBreakdown(userId, range = '30d')`

Who engaged with the creator during the range, split into three groups that add up to the whole. It suits a pie or donut chart.

```ts
{ userId, range, from, to, total, slices: AudienceSlice[] }
AudienceSlice = { segment, label, value, share, previousShare }
```

| Segment | `label` | Who |
| --- | --- | --- |
| `subscribers` | Subscribers | Subscribers (they also follow, but count only here) |
| `followers` | Followers | Followers who don't subscribe |
| `nonFollowers` | Not following | Everyone else |

`value` is likes + comments + shares from that group, and `total` matches the overview's likes + comments + shares for the same range. `share` values add up to 1. `previousShare` is the same share for the previous period, or `null` for `90d`. Slices always come back in the order above, so each group keeps the same color. Viral days pull in more non-followers, so the "Not following" slice grows around follower spikes.

The same split is available per day in the timeseries points as `engagementFromSubscribers`, `engagementFromFollowers` and `engagementFromNonFollowers`, for a stacked bar over time.

---

## Errors

These throw a normal `Error`, so React Query's `error` and `isError` pick them up:

| Situation | Message |
| --- | --- |
| Creator endpoint for a non-creator | `No analytics for user u002 (not a creator)` |
| Bad range | `Unknown range "1y". Use one of: 7d, 30d, 90d` |
| Bad board or week for movers | `Unknown board "..."`, `No leaderboard data for week ending ...` |
| Simulated network failure | `Network error (simulated)` when `FAILURE_RATE > 0` |

A non-creator error isn't worth retrying. Check `fetchCreators()` first, or pass `retry: false` for those queries.

---

## Suggested query setup

The data never changes while the app is running, so long cache times are safe. Put the range in the key so switching tabs caches each range on its own.

| Data | Query key | `staleTime` |
| --- | --- | --- |
| Creator list | `['analytics', 'creators']` | `Infinity` |
| Overview | `['analytics', userId, 'overview', range]` | `Infinity` |
| Timeseries | `['analytics', userId, 'timeseries', range]` | `Infinity` |
| Rank history | `['analytics', userId, 'ranks', weeks]` | `Infinity` |
| Movers | `['analytics', 'movers', board, weekEnding ?? 'latest']` | `Infinity` |
| Top posts | `['analytics', userId, 'top-posts', sort, limit]` | `Infinity` |
| Heatmap | `['analytics', userId, 'heatmap']` | `Infinity` |
| Sports | `['analytics', userId, 'sports']` | `Infinity` |
| Audience | `['analytics', userId, 'audience', range]` | `Infinity` |

Starting every key with `'analytics'` lets you clear all of them at once with `queryClient.invalidateQueries({ queryKey: ['analytics'] })`.

### Example

The same pattern as the existing hooks. Adjust it to taste.

```ts
import { useQuery } from '@tanstack/react-query';
import { fetchCreatorOverview, type AnalyticsRange } from '../api/analytics';

export const useCreatorOverview = (userId: string | null, range: AnalyticsRange) =>
    useQuery({
        queryKey: ['analytics', userId, 'overview', range],
        queryFn: () => fetchCreatorOverview(userId!, range),
        enabled: !!userId,
        staleTime: Infinity,
        retry: false,
    });
```

In a screen:

```tsx
const userId = useAuthStore((s) => s.currentUserId);
const [range, setRange] = useState<AnalyticsRange>('30d');
const { data, isPending, isError, refetch } = useCreatorOverview(userId, range);

// data.followers.current, data.followers.changePct, ...
```

When the range changes, the old range's data disappears while the new one loads. If you'd rather keep the old numbers on screen, add `placeholderData: keepPreviousData` (imported from `@tanstack/react-query`).

---

## Good demo data

- **`u001` (the demo user)** has the most interesting history. Followers grow from about 320 to 633 over 90 days. He climbs from the low 40s to 23rd on Points. His Accuracy rank dips mid-season and recovers.
- **`u028`** has the most followers, useful for checking large numbers.
- To test error states, set `FAILURE_RATE` in `client.ts` to something like `0.3`.
