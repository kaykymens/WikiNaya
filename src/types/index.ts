export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  inviteCode: string;
  createdBy: string;
  members: Record<string, User>;
  createdAt: Date;
  updatedAt: Date;
}

export interface WatchlistEntry {
  id: string;
  playlistId: string;
  movieId: number;
  title: string;
  poster_path: string;
  overview: string;
  release_date: string;
  vote_average: number;
  category: 'want_to_watch' | 'watching' | 'watched' | 'abandoned';
  rating?: number;
  emoji?: string;
  addedBy: string;
  addedAt: Date;
}

export interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  release_date: string;
  vote_average: number;
  genre_ids: number[];
}

export interface SearchResult {
  results: Movie[];
  total_pages: number;
  page: number;
}
