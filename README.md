# Sports Demo

A sports social app built with Expo and React Native. Users post picks, follow games, comment, and compete on leaderboards. Everything runs on generated mock data, so there is no backend to set up.

## Why this exists

I'm taking on freelance work building React Native components and features. I wanted a project I could point to that shows how I build, not just screenshots of finished screens. The subject comes from my time on Sobet, a sports social and networking app, where I worked on performance, design, data storage, analytics and API integration. This demo covers the same ground at a smaller scale.

The goal is a small app where each part is something a client might ask me to build:

- A feed with post cards, a comment sheet and game cards
- Auth-gated actions (guests browse, signed-in users like and comment)
- A theming system with light and dark mode
- Sortable and filterable lists backed by a data layer
- Eventually, an analytics dashboard (see [Roadmap](#roadmap))

## What's in the app

| Tab | What it does |
| --- | --- |
| **Home** | Feed of posts. Pull to refresh. Each post shows its author, text, an attached game if there is one, and a like / comment / share bar. |
| **Scores** | Final games only, newest first, with a larger game card showing each team's score. Chips filter by sport, and the sports come from the games themselves. |
| **Picks** | Placeholder for now. |
| **Leaderboard** | Four sort tabs: Points, Accuracy, Streak, Correct. Tap a user for a stats popup with their rank in the active sort. Accuracy needs at least 20 picks to qualify so a 1-for-1 user can't top the list. |
| **Profile** | Sign in as the demo user or sign out, plus the light / dark / system theme switch. |

Guests can read everything. Liking opens a themed "Sign in required" prompt, and the comment sheet swaps its input for a "Go to Profile" button. Signed-in users can like (with an instant, rollback-safe update), comment, and reply.

## How I approached it

These are the decisions that shaped the code, and the reasoning behind each.

### Treat the mock data like a real API

The generated data lives in `src/data`, but screens never import it directly. Everything goes through `src/api`, which wraps the data in async functions with simulated latency and an optional failure rate, and then through hooks in `src/hooks`. Loading spinners, error states, retries and optimistic updates all get exercised for real. When this app is pointed at a real backend, only `src/api` changes.

`FAILURE_RATE` in `src/api/client.ts` makes requests fail on purpose, which is how I test the error and rollback paths.

### TanStack Query for server state, Zustand for client state

Data that would come from a server (posts, comments, users, teams, games, likes) lives in TanStack Query. Things that belong to the device (the chosen theme, who is signed in, whether the sign-in prompt is open) live in small Zustand stores. Keeping the two apart means a refetch never wipes out a UI preference.

Query keys: `['posts']`, `['comments', postId]`, `['users']`, `['teams']`, `['games']`, `['likes', userId]`.

Users, teams and games are reference data that rarely changes. Each is fetched once as a full list with `staleTime: Infinity`, and `useUser(id)`, `useTeam(id)` and `useGame(id)` pick one item out with `select`. Fifty post cards asking for their author make one request.

### Optimistic likes

Tapping like updates the post count and the liked state immediately, then confirms with the server. If the request fails, both are rolled back from a snapshot taken before the change.

### A semantic theme instead of hex codes

Components ask for roles like `surface`, `textMuted` or `primary` and never use raw colors. Light and dark are two palettes that fill the same roles. `useThemedStyles(createStyles)` rebuilds a screen's styles when the mode changes. In dark mode, shadows are replaced by borders and lighter surfaces, because shadows disappear on dark backgrounds.

The team colors on game cards are the exception, since they are data. A small luminance check picks black or white text for each team color, and a color-distance check swaps in a team's secondary color when both teams are too similar.

### Gate actions, not screens

Auth is a plain signed-in or signed-out state. `useRequireAuth()` wraps an action: signed-in users run it, guests get the sign-in prompt. This keeps the rule in one place, so gating a new button is one line. Sign-in is a single demo-user button because the point is the state handling, not a login form.

### Persisted state and the splash screen

The theme and the signed-in user are saved with Zustand's `persist` and AsyncStorage. The splash screen stays up until both have loaded, so the app never flashes the wrong theme or the wrong user on launch.

### Expo Router, React Compiler

Routes are files in `src/app`. Expo Router bundles its own React Navigation, so theme pieces are imported from `expo-router`. React Compiler is on, which means components are always rendered as JSX and never called as functions.

## Tech stack

- Expo SDK 58, React Native 0.88, TypeScript
- Expo Router for navigation
- TanStack Query v5 for server state
- Zustand with AsyncStorage persistence for client state
- `@expo/vector-icons` for icons

## Project structure

```
src/
  app/          Screens (one file per route) and the tab layout
  components/   PostCard, CommentModal, GameCard, UserStatsModal, SignInPrompt, ...
  hooks/        useAuth, useRequireAuth, usePosts, useLikes, useComments, useUser, ...
  api/          Fake API layer: db, client (latency / failures), queryClient, endpoints
  data/         Generated mock data and its types
  store/        Zustand stores: theme, auth, sign-in prompt
  theme/        Palettes, useTheme / useThemedStyles, color helpers
```

## Getting started

```bash
npm install
npx expo start
```

Then open it in Expo Go, an Android emulator, or an iOS simulator. If you add a package, use `npx expo install <package>` so the version matches the SDK.

```bash
npx tsc --noEmit   # typecheck
npx expo lint      # lint
```

The type check currently reports five `ColorValue` errors in the tab icon props in `_layout.tsx`. They predate the recent work and don't affect the app.

## Mock data

About 160 users, plus teams, games, posts and comments across eight sports, generated from a seeded script so the data is the same every run. Games come in three states (final, live, scheduled), which is why the Scores tab filters for final games with scores. Data resets on app restart, because likes and comments live in memory.

## Roadmap

The next piece is an **analytics suite for creators**: a dashboard that shows an influencer how their audience and content are doing, and how they are moving on the leaderboards. It reuses what already exists (the fake API, query hooks, themed components, the leaderboard sorts), and it is also the kind of feature I did at Sobet.

This is a plan only. None of it is built yet.

### What the dashboard should show

- **Audience:** followers and subscribers, each with the change over a chosen period
- **Post interactions:** likes, comments and shares totals, an engagement rate, and which posts did best
- **Tier:** the creator's current tier and how far they are from the next one
- **Movement on the lists:** the creator's rank on each leaderboard (Points, Accuracy, Streak, Correct), with arrows and numbers for how much it moved recently, and their biggest climbs and drops

### Phases

1. **Data.** Extend the generator so each creator has a history instead of one snapshot: a daily record of followers, subscribers, interaction totals and rank on each list. Add the new fields to `types.ts`.
2. **API and hooks.** Add analytics endpoints to `src/api` (for example `fetchCreatorAnalytics(userId, range)`) and hooks such as `useCreatorAnalytics`, with query keys like `['analytics', userId, range]`. Include loading and error states from the start, as with the other screens.
3. **Dashboard screen.** Stat tiles with deltas, a trend chart for followers and subscribers, a rank-movement list, and a top-posts list. A date-range switch (7 days, 30 days, 90 days) drives all of it.
4. **Tier.** Show the current tier and a progress bar toward the next. Needs the tier rules below.
5. **Leaderboard tie-in.** Show small up/down movement arrows on the existing leaderboard rows, using the same history.

### Data model additions

- `subscribers` on users, next to the existing `followers`
- `tier` on users, or derived from the rules below
- A `CreatorSnapshot` record per user per day: followers, subscribers, likes, comments, shares, and rank for each list
- Rank history is what makes "recent changes to their place" possible. The current data only knows who is ranked where today.

### Decisions to make before building

- **Who counts as a creator?** Everyone with a tier, or only verified users (about 7% of the mock users have `verified` set)? The demo user needs to qualify so the dashboard can be shown.
- **Tier rules.** Based on points, on followers, or on both? How many tiers, and what are they called?
- **Charts.** Pick a charting library that works with Expo's SDK 58 and React Native 0.88, and check the Expo docs before adding anything.
- **Where it lives.** A sixth tab, a section of Profile, or a screen reached from Profile. The tab bar is already full with five tabs.
- **What a subscriber is.** A paid follower, or a separate opt-in? This changes what the number means.

### Later ideas

- Compare a creator against the average for their tier
- Best times to post, from interaction timing
- A notification or banner when a creator moves a lot on a list
- Replace the mock data with a small real backend

## License

See `LICENSE`.
