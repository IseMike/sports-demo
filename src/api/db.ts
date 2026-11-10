import type { Comment, Game, Post, Team, User } from '../data';
import {
    comments as commentsData,
    games as gamesData,
    posts as postsData,
    teams as teamsData,
    users as usersData,
} from '../data';

// The fake "database". It lives in memory, so changes reset when the app restarts.
// Copy the imported mock arrays once here. Mutations should change THESE copies
// and never the arrays imported from '../data'.
export const db = {
    posts: [...postsData] as Post[],
    comments: [...commentsData] as Comment[],
    users: [...usersData] as User[],
    teams: [...teamsData] as Team[],
    games: [...gamesData] as Game[],
    // userId -> the set of post IDs that user has liked
    likes: new Map<string, Set<string>>(),
};
