export type SportId =
  | 'football'
  | 'basketball'
  | 'baseball'
  | 'hockey'
  | 'soccer'
  | 'volleyball'
  | 'rugby'
  | 'lacrosse';

export interface Sport {
  id: SportId;
  name: string;
  icon: string;
  season: string;
}

export interface Team {
  id: string;
  sportId: SportId;
  city: string;
  name: string;
  abbr: string;
  primaryColor: string;
  secondaryColor: string;
  record: { wins: number; losses: number };
  founded: number;
  followers: number;
}

export interface UserStats {
  picksMade: number;
  picksCorrect: number;
  currentStreak: number;
  bestStreak: number;
  points: number;
}

export interface User {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatarColor: string;
  location: string;
  favoriteSportIds: SportId[];
  favoriteTeamIds: string[];
  verified: boolean;
  joinedAt: string;
  followers: number;
  following: number;
  stats: UserStats;
}

export type GameStatus = 'scheduled' | 'live' | 'final';

export interface Game {
  id: string;
  sportId: SportId;
  homeTeamId: string;
  awayTeamId: string;
  status: GameStatus;
  startTime: string;
  homeScore: number | null;
  awayScore: number | null;
  period: string | null;
  winnerTeamId: string | null;
  venue: string;
  spread: number | null;
  attendance: number | null;
}

export type PostType = 'pick' | 'text' | 'highlight' | 'poll' | 'image';

export interface PollOption {
  id: string;
  label: string;
  teamId: string;
  votes: number;
}

export interface Post {
  id: string;
  authorId: string;
  type: PostType;
  sportId: SportId;
  body: string;
  createdAt: string;
  likes: number;
  shares: number;
  commentCount: number;
  tags: string[];
  gameId?: string;
  teamId?: string;
  pick?: { teamId: string; confidence: number };
  poll?: { options: PollOption[]; endsAt: string };
  imageUrl?: string;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  parentId: string | null;
  body: string;
  likes: number;
  createdAt: string;
}
