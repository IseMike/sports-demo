import type { Post, SportId } from '../data';
import {
    activityHeatmaps,
    creatorDaily,
    creatorIds,
    postPerformance,
    sportBreakdowns,
    weeklyLeaderboard,
    type CreatorDailySnapshot,
    type WeeklyLeaderboardSnapshot,
} from '../data/analytics';
import { simulateNetwork } from './client';
import { db } from './db';

// Creator analytics endpoints.
//
// Everything here is read-only and computed from the generated history in
// src/data/analytics.ts. Responses are already aggregated the way a real
// analytics service would return them, so screens never have to crunch the
// raw daily rows themselves. Full usage notes: docs/ANALYTICS_API.md

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export type AnalyticsRange = '7d' | '30d' | '90d';
export const ANALYTICS_RANGES: AnalyticsRange[] = ['7d', '30d', '90d'];

export type LeaderboardBoard = 'points' | 'accuracy' | 'streak' | 'correct';
export const LEADERBOARD_BOARDS: LeaderboardBoard[] = ['points', 'accuracy', 'streak', 'correct'];

export type TimeseriesPoint = Omit<CreatorDailySnapshot, 'userId'>;

export interface CreatorSummary {
    userId: string;
    followers: number;
    subscribers: number;
    isVerified: boolean;
}

// A value for the selected period, plus the same value for the period just
// before it, so the UI can show "+12% vs previous 30 days".
export interface MetricChange {
    current: number;
    previous: number | null; // null when there is no earlier period in the data (90d)
    change: number | null; // current - previous
    changePct: number | null; // e.g. 0.125 = +12.5%. null if previous is null or 0
}

export interface CreatorOverview {
    userId: string;
    range: AnalyticsRange;
    from: string; // first day included, YYYY-MM-DD
    to: string; // last day included, YYYY-MM-DD
    // Audience: level at the END of the period vs the end of the previous period
    followers: MetricChange;
    subscribers: MetricChange;
    // Activity: totals added DURING the period vs during the previous period
    newFollowers: MetricChange;
    newSubscribers: MetricChange;
    posts: MetricChange;
    likes: MetricChange;
    comments: MetricChange;
    shares: MetricChange;
    profileViews: MetricChange;
    // (likes + comments + shares) / profile views for the period, 0 to 1+
    engagementRate: MetricChange;
    // All-time totals as of `to`
    lifetime: { posts: number; likes: number; comments: number; shares: number };
}

export interface CreatorTimeseries {
    userId: string;
    range: AnalyticsRange;
    points: TimeseriesPoint[]; // oldest first, one per day
}

export interface RankWeek {
    weekEnding: string;
    points: number;
    picksMade: number;
    picksCorrect: number;
    accuracy: number;
    currentStreak: number;
    ranks: Record<LeaderboardBoard, number | null>;
}

export interface RankMovement {
    board: LeaderboardBoard;
    current: number | null;
    previous: number | null; // last week
    // Positive = climbed (rank number got smaller). null if either week is unranked.
    change: number | null;
    best: number | null; // best (lowest) rank in the history returned
    worst: number | null;
}

export interface RankHistory {
    userId: string;
    weeks: RankWeek[]; // oldest first
    movement: RankMovement[]; // one entry per board, same order as LEADERBOARD_BOARDS
}

export interface LeaderboardMover {
    userId: string;
    from: number;
    to: number;
    change: number; // positive = climbed
}

export interface LeaderboardMovers {
    board: LeaderboardBoard;
    weekEnding: string;
    comparedTo: string;
    climbers: LeaderboardMover[]; // biggest climbs first
    fallers: LeaderboardMover[]; // biggest drops first (change is negative)
}

export type TopPostSort = 'likes' | 'engagementRate' | 'impressions';

export interface TopPost {
    post: Post;
    likesByDay: number[]; // first 7 days after posting
    cumulativeLikes: number[];
    impressions: number;
    engagementRate: number;
}

export interface ActivityHeatmapResponse {
    userId: string;
    // [weekday][hour], weekday 0 = Monday ... 6 = Sunday, hour 0-23
    interactions: number[][];
    max: number; // largest cell, handy for scaling colors
    bestSlot: { weekday: number; hour: number; interactions: number };
}

export interface SportAccuracy {
    sportId: SportId;
    picksMade: number;
    picksCorrect: number;
    accuracy: number; // 0 to 1
    share: number; // fraction of this creator's picks, 0 to 1
}

export interface SportBreakdownResponse {
    userId: string;
    sports: SportAccuracy[]; // most picks first
}

export type AudienceSegment = 'subscribers' | 'followers' | 'nonFollowers';
export const AUDIENCE_SEGMENTS: AudienceSegment[] = ['subscribers', 'followers', 'nonFollowers'];

export interface AudienceSlice {
    segment: AudienceSegment;
    label: string; // ready to show: "Subscribers", "Followers", "Not following"
    value: number; // likes + comments + shares from this group during the range
    share: number; // fraction of all engagement, 0 to 1. The three shares add up to 1
    previousShare: number | null; // same share for the previous period (null for 90d)
}

export interface AudienceBreakdown {
    userId: string;
    range: AnalyticsRange;
    from: string;
    to: string;
    total: number; // all likes + comments + shares during the range
    slices: AudienceSlice[]; // always the three segments, in AUDIENCE_SEGMENTS order
}

// ---------------------------------------------------------------------------
// Internal helpers (built once, at import time)
// ---------------------------------------------------------------------------

const RANGE_DAYS: Record<AnalyticsRange, number> = { '7d': 7, '30d': 30, '90d': 90 };

const dailyByUser = new Map<string, CreatorDailySnapshot[]>();
for (const row of creatorDaily) {
    const list = dailyByUser.get(row.userId) ?? [];
    list.push(row);
    dailyByUser.set(row.userId, list);
}
for (const list of dailyByUser.values()) list.sort((a, b) => a.date.localeCompare(b.date));

const weeklyByUser = new Map<string, WeeklyLeaderboardSnapshot[]>();
for (const row of weeklyLeaderboard) {
    const list = weeklyByUser.get(row.userId) ?? [];
    list.push(row);
    weeklyByUser.set(row.userId, list);
}
for (const list of weeklyByUser.values()) list.sort((a, b) => a.weekEnding.localeCompare(b.weekEnding));

const allWeeks = [...new Set(weeklyLeaderboard.map((r) => r.weekEnding))].sort();

function assertRange(range: AnalyticsRange) {
    if (!(range in RANGE_DAYS)) {
        throw new Error(`Unknown range "${range}". Use one of: ${ANALYTICS_RANGES.join(', ')}`);
    }
}

function getDaily(userId: string): CreatorDailySnapshot[] {
    const rows = dailyByUser.get(userId);
    if (!rows) throw new Error(`No analytics for user ${userId} (not a creator)`);
    return rows;
}

function getWeekly(userId: string): WeeklyLeaderboardSnapshot[] {
    const rows = weeklyByUser.get(userId);
    if (!rows) throw new Error(`No leaderboard history for user ${userId}`);
    return rows;
}

const round = (n: number, places = 4) => Math.round(n * 10 ** places) / 10 ** places;

function makeChange(current: number, previous: number | null): MetricChange {
    if (previous === null) return { current, previous: null, change: null, changePct: null };
    return {
        current,
        previous,
        change: round(current - previous),
        changePct: previous === 0 ? null : round((current - previous) / previous),
    };
}

const sum = (rows: CreatorDailySnapshot[], key: keyof CreatorDailySnapshot) =>
    rows.reduce((total, r) => total + (r[key] as number), 0);

const toRankWeek = ({ userId: _userId, ...rest }: WeeklyLeaderboardSnapshot): RankWeek => rest;

// ---------------------------------------------------------------------------
// Endpoints
// ---------------------------------------------------------------------------

// GET /analytics/creators
// Everyone who has analytics, most followers first.
export async function fetchCreators(): Promise<CreatorSummary[]> {
    const list = creatorIds.map((userId) => {
        const latest = getDaily(userId).at(-1)!;
        const user = db.users.find((u) => u.id === userId);
        return {
            userId,
            followers: latest.followers,
            subscribers: latest.subscribers,
            isVerified: user?.verified ?? false,
        };
    });
    list.sort((a, b) => b.followers - a.followers);
    return simulateNetwork(list);
}

// GET /analytics/creators/:userId/overview?range=30d
// Stat-tile numbers for one creator, each compared with the previous period.
export async function fetchCreatorOverview(
    userId: string,
    range: AnalyticsRange = '30d',
): Promise<CreatorOverview> {
    assertRange(range);
    const rows = getDaily(userId);
    const days = RANGE_DAYS[range];
    const current = rows.slice(-days);
    const hasPrevious = rows.length >= days * 2;
    const previous = hasPrevious ? rows.slice(-days * 2, -days) : null;
    const last = current.at(-1)!;
    const prevLast = previous?.at(-1) ?? null;

    const period = (key: keyof CreatorDailySnapshot) =>
        makeChange(sum(current, key), previous ? sum(previous, key) : null);

    const engagement = (r: CreatorDailySnapshot[]) => {
        const views = sum(r, 'profileViews');
        return views === 0 ? 0 : round((sum(r, 'newLikes') + sum(r, 'newComments') + sum(r, 'newShares')) / views);
    };

    const overview: CreatorOverview = {
        userId,
        range,
        from: current[0].date,
        to: last.date,
        followers: makeChange(last.followers, prevLast?.followers ?? null),
        subscribers: makeChange(last.subscribers, prevLast?.subscribers ?? null),
        newFollowers: period('newFollowers'),
        newSubscribers: period('newSubscribers'),
        posts: period('newPosts'),
        likes: period('newLikes'),
        comments: period('newComments'),
        shares: period('newShares'),
        profileViews: period('profileViews'),
        engagementRate: makeChange(engagement(current), previous ? engagement(previous) : null),
        lifetime: {
            posts: last.totalPosts,
            likes: last.totalLikes,
            comments: last.totalComments,
            shares: last.totalShares,
        },
    };
    return simulateNetwork(overview);
}

// GET /analytics/creators/:userId/timeseries?range=30d
// One point per day for charts. Every metric is included; pick the ones you plot.
export async function fetchCreatorTimeseries(
    userId: string,
    range: AnalyticsRange = '30d',
): Promise<CreatorTimeseries> {
    assertRange(range);
    const points = getDaily(userId)
        .slice(-RANGE_DAYS[range])
        .map(({ userId: _userId, ...rest }) => rest);
    return simulateNetwork({ userId, range, points });
}

// GET /analytics/users/:userId/rank-history?weeks=13
// Weekly leaderboard positions for ANY user (not just creators).
export async function fetchRankHistory(userId: string, weeks = 13): Promise<RankHistory> {
    if (!Number.isInteger(weeks) || weeks < 1) throw new Error('weeks must be a whole number of 1 or more');
    const rows = getWeekly(userId).slice(-weeks).map(toRankWeek);
    const latest = rows.at(-1)!;
    const lastWeek = rows.length > 1 ? rows.at(-2)! : null;

    const movement = LEADERBOARD_BOARDS.map((board): RankMovement => {
        const ranked = rows.map((w) => w.ranks[board]).filter((r): r is number => r !== null);
        const current = latest.ranks[board];
        const previous = lastWeek?.ranks[board] ?? null;
        return {
            board,
            current,
            previous,
            change: current !== null && previous !== null ? previous - current : null,
            best: ranked.length ? Math.min(...ranked) : null,
            worst: ranked.length ? Math.max(...ranked) : null,
        };
    });

    return simulateNetwork({ userId, weeks: rows, movement });
}

// GET /analytics/leaderboards/:board/movers?limit=5&weekEnding=YYYY-MM-DD
// Biggest climbs and drops on one board, week over week. Defaults to the latest week.
export async function fetchLeaderboardMovers(
    board: LeaderboardBoard,
    { limit = 5, weekEnding }: { limit?: number; weekEnding?: string } = {},
): Promise<LeaderboardMovers> {
    if (!LEADERBOARD_BOARDS.includes(board)) throw new Error(`Unknown board "${board}"`);
    const week = weekEnding ?? allWeeks.at(-1)!;
    const idx = allWeeks.indexOf(week);
    if (idx === -1) throw new Error(`No leaderboard data for week ending ${week}`);
    if (idx === 0) throw new Error(`Week ending ${week} is the first week, so there is nothing to compare it to`);
    const prevWeek = allWeeks[idx - 1];

    const movers: LeaderboardMover[] = [];
    for (const rows of weeklyByUser.values()) {
        const now = rows.find((r) => r.weekEnding === week)?.ranks[board] ?? null;
        const before = rows.find((r) => r.weekEnding === prevWeek)?.ranks[board] ?? null;
        if (now === null || before === null || now === before) continue;
        movers.push({ userId: rows[0].userId, from: before, to: now, change: before - now });
    }

    const climbers = movers.filter((m) => m.change > 0).sort((a, b) => b.change - a.change).slice(0, limit);
    const fallers = movers.filter((m) => m.change < 0).sort((a, b) => a.change - b.change).slice(0, limit);
    return simulateNetwork({ board, weekEnding: week, comparedTo: prevWeek, climbers, fallers });
}

// GET /analytics/creators/:userId/top-posts?sort=likes&limit=5
// The creator's best posts from the feed, with their first-week like curve.
export async function fetchTopPosts(
    userId: string,
    { sort = 'likes', limit = 5 }: { sort?: TopPostSort; limit?: number } = {},
): Promise<TopPost[]> {
    getDaily(userId); // throws for non-creators, same as the other creator endpoints
    const items: TopPost[] = [];
    for (const perf of postPerformance) {
        if (perf.userId !== userId) continue;
        const post = db.posts.find((p) => p.id === perf.postId);
        if (!post) continue;
        items.push({
            post,
            likesByDay: perf.likesByDay,
            cumulativeLikes: perf.cumulativeLikes,
            impressions: perf.impressions,
            engagementRate: perf.engagementRate,
        });
    }
    const key = (t: TopPost) => (sort === 'likes' ? t.post.likes : t[sort]);
    items.sort((a, b) => key(b) - key(a));
    return simulateNetwork(items.slice(0, limit));
}

// GET /analytics/creators/:userId/activity-heatmap
export async function fetchActivityHeatmap(userId: string): Promise<ActivityHeatmapResponse> {
    getDaily(userId);
    const entry = activityHeatmaps.find((h) => h.userId === userId);
    if (!entry) throw new Error(`No activity data for user ${userId}`);

    let best = { weekday: 0, hour: 0, interactions: -1 };
    entry.interactions.forEach((row, weekday) =>
        row.forEach((interactions, hour) => {
            if (interactions > best.interactions) best = { weekday, hour, interactions };
        }),
    );
    return simulateNetwork({
        userId,
        interactions: entry.interactions.map((row) => [...row]),
        max: best.interactions,
        bestSlot: best,
    });
}

// GET /analytics/creators/:userId/sports
export async function fetchSportBreakdown(userId: string): Promise<SportBreakdownResponse> {
    getDaily(userId);
    const entry = sportBreakdowns.find((s) => s.userId === userId);
    if (!entry) throw new Error(`No sport data for user ${userId}`);
    const total = entry.sports.reduce((t, s) => t + s.picksMade, 0);
    const sports = entry.sports
        .map((s) => ({
            sportId: s.sportId as SportId,
            picksMade: s.picksMade,
            picksCorrect: s.picksCorrect,
            accuracy: s.picksMade ? round(s.picksCorrect / s.picksMade) : 0,
            share: total ? round(s.picksMade / total) : 0,
        }))
        .sort((a, b) => b.picksMade - a.picksMade);
    return simulateNetwork({ userId, sports });
}

// GET /analytics/creators/:userId/audience?range=30d
// Who engaged: subscribers, followers who don't subscribe, and people who don't
// follow at all. Parts of a whole, so it suits a pie or donut chart.
const SEGMENT_FIELD: Record<AudienceSegment, keyof CreatorDailySnapshot> = {
    subscribers: 'engagementFromSubscribers',
    followers: 'engagementFromFollowers',
    nonFollowers: 'engagementFromNonFollowers',
};
const SEGMENT_LABEL: Record<AudienceSegment, string> = {
    subscribers: 'Subscribers',
    followers: 'Followers',
    nonFollowers: 'Not following',
};

export async function fetchAudienceBreakdown(
    userId: string,
    range: AnalyticsRange = '30d',
): Promise<AudienceBreakdown> {
    assertRange(range);
    const rows = getDaily(userId);
    const days = RANGE_DAYS[range];
    const current = rows.slice(-days);
    const previous = rows.length >= days * 2 ? rows.slice(-days * 2, -days) : null;

    const totalOf = (r: CreatorDailySnapshot[]) =>
        AUDIENCE_SEGMENTS.reduce((t, seg) => t + sum(r, SEGMENT_FIELD[seg]), 0);
    const total = totalOf(current);
    const prevTotal = previous ? totalOf(previous) : 0;

    const slices = AUDIENCE_SEGMENTS.map((segment): AudienceSlice => {
        const value = sum(current, SEGMENT_FIELD[segment]);
        return {
            segment,
            label: SEGMENT_LABEL[segment],
            value,
            share: total ? round(value / total) : 0,
            previousShare:
                previous && prevTotal ? round(sum(previous, SEGMENT_FIELD[segment]) / prevTotal) : null,
        };
    });

    return simulateNetwork({
        userId,
        range,
        from: current[0].date,
        to: current.at(-1)!.date,
        total,
        slices,
    });
}
