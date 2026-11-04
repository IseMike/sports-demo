import { comments } from './comments';
import { games } from './games';
import { posts } from './posts';
import { sports } from './sports';
import { teams } from './teams';
import { users } from './users';
import type { Comment, Game, Post, Sport, Team, User } from './types';

export * from './types';
export { comments, games, posts, sports, teams, users };

const byId = <T extends { id: string }>(list: T[]) => new Map(list.map((x) => [x.id, x]));

const sportMap = byId<Sport>(sports);
const teamMap = byId<Team>(teams);
const userMap = byId<User>(users);
const gameMap = byId<Game>(games);
const postMap = byId<Post>(posts);

export const getSport = (id: string) => sportMap.get(id);
export const getTeam = (id: string) => teamMap.get(id);
export const getUser = (id: string) => userMap.get(id);
export const getGame = (id: string) => gameMap.get(id);
export const getPost = (id: string) => postMap.get(id);

export const getCommentsForPost = (postId: string): Comment[] =>
  comments.filter((c) => c.postId === postId);

export const getPostsByUser = (userId: string): Post[] =>
  posts.filter((p) => p.authorId === userId);

export const getTeamsBySport = (sportId: string): Team[] =>
  teams.filter((t) => t.sportId === sportId);

export const getGamesBySport = (sportId: string): Game[] =>
  games.filter((g) => g.sportId === sportId);

export const teamLabel = (t: Team) => `${t.city} ${t.name}`;
