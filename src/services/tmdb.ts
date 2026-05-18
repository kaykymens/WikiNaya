const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';

export async function searchMovies(query: string, page = 1) {
  const url = `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}&page=${page}&language=pt-BR`;
  const response = await fetch(url);
  return response.json();
}

export async function getTrendingMovies(page = 1) {
  const url = `${BASE_URL}/trending/movie/week?api_key=${API_KEY}&page=${page}&language=pt-BR`;
  const response = await fetch(url);
  return response.json();
}

export async function getMovieDetails(movieId: number) {
  const url = `${BASE_URL}/movie/${movieId}?api_key=${API_KEY}&language=pt-BR`;
  const response = await fetch(url);
  return response.json();
}

export function getPosterUrl(posterPath: string, size = 'w500') {
  return `https://image.tmdb.org/t/p/${size}${posterPath}`;
}
