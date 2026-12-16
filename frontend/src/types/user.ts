export interface AuthorStats {
  published: number;
  drafts: number;
  likesReceived: number;
  viewsReceived: number;
}

export interface UserProfile {
  id: string;
  name: string;
  handle: string | null;
  bio: string | null;
  image: string | null;
  role: string;
  createdAt: string;
  email?: string;
  stats: AuthorStats;
}

export interface ProfileInput {
  name?: string;
  handle?: string;
  bio?: string;
  image?: string;
}