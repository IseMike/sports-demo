import type { Game, Team, User } from '../data';
import { db } from './db';
import { simulateNetwork } from './client';

// "Reference" data rarely changes, so the app fetches each list once and
// looks single items up from the cached list (see the hooks).
export const fetchUsers = (): Promise<User[]> => simulateNetwork([...db.users]);
export const fetchTeams = (): Promise<Team[]> => simulateNetwork([...db.teams]);
export const fetchGames = (): Promise<Game[]> => simulateNetwork([...db.games]);
