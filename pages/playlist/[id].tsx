import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { auth } from '@/config/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { getPlaylistById } from '@/services/playlist';
import { getWatchlistEntries, addWatchlistEntry, removeWatchlistEntry, updateWatchlistEntry } from '@/services/watchlist';
import { searchMovies, getTrendingMovies } from '@/services/tmdb';
import { Playlist, WatchlistEntry, Movie } from '@/types';
import styles from '@/styles/playlist.module.css';

export default function PlaylistPage() {
  const router = useRouter();
  const { id } = router.query;

  const [user, setUser] = useState<any>(null);
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [entries, setEntries] = useState<WatchlistEntry[]>([]);
  const [searchResults, setSearchResults] = useState<Movie[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('want_to_watch');

  const categories = [
    { id: 'want_to_watch', label: '🎬 Quero Ver' },
    { id: 'watching', label: '👀 Assistindo' },
    { id: 'watched', label: '✅ Assistido' },
    { id: 'abandoned', label: '❌ Abandonado' },
  ];

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        router.push('/');
        return;
      }
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    if (!id || typeof id !== 'string') return;

    const loadData = async () => {
      try {
        const playlistData = await getPlaylistById(id);
        if (!playlistData) {
          router.push('/dashboard');
          return;
        }
        setPlaylist(playlistData);

        const entriesData = await getWatchlistEntries(id);
        setEntries(entriesData);
      } catch (err) {
        console.error('Erro ao carregar:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id, router]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      const data = await searchMovies(query);
      setSearchResults(data.results || []);
    } catch (err) {
      console.error('Erro na busca:', err);
    }
  };

  const handleAddMovie = async (movie: Movie, category: string) => {
    if (!user || !id || typeof id !== 'string') return;

    try {
      await addWatchlistEntry(id, movie, category, user.uid);
      const entriesData = await getWatchlistEntries(id);
      setEntries(entriesData);
      setSearchResults([]);
      setQuery('');
    } catch (err) {
      console.error('Erro ao adicionar:', err);
    }
  };

  const handleRemoveMovie = async (entryId: string) => {
    try {
      await removeWatchlistEntry(entryId);
      const entriesData = await getWatchlistEntries(id as string);
      setEntries(entriesData);
    } catch (err) {
      console.error('Erro ao remover:', err);
    }
  };

  const filteredEntries = entries.filter((e) => e.category === selectedCategory);

  if (loading) {
    return <div className={styles.loading}>Carregando...</div>;
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <Link href="/dashboard">
          <span className={styles.back}>← Voltar</span>
        </Link>
        <div>
          <h1>{playlist?.name}</h1>
          <p>{playlist?.description}</p>
        </div>
        <div className={styles.code}>
          <span>Código:</span>
          <strong>{playlist?.inviteCode}</strong>
        </div>
      </header>

      <main className={styles.main}>
        <form onSubmit={handleSearch} className={styles.searchForm}>
          <input
            type="text"
            placeholder="Buscar filmes..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit">🔍</button>
        </form>

        {searchResults.length > 0 && (
          <div className={styles.results}>
            <h3>Resultados da Busca</h3>
            <div className={styles.moviesGrid}>
              {searchResults.slice(0, 10).map((movie) => (
                <div key={movie.id} className={styles.movieCard}>
                  {movie.poster_path && (
                    <img
                      src={`https://image.tmdb.org/t/p/w300${movie.poster_path}`}
                      alt={movie.title}
                    />
                  )}
                  <h4>{movie.title}</h4>
                  <div className={styles.addOptions}>
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => handleAddMovie(movie, cat.id)}
                        className={styles.addBtn}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className={styles.categories}>
          {categories.map((cat) => (
            <button
              key={cat.id}
              className={`${styles.categoryBtn} ${selectedCategory === cat.id ? styles.active : ''}`}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.label}
              <span className={styles.count}>
                {entries.filter((e) => e.category === cat.id).length}
              </span>
            </button>
          ))}
        </div>

        <div className={styles.entriesGrid}>
          {filteredEntries.length === 0 ? (
            <div className={styles.empty}>
              <p>Nenhum filme nesta categoria</p>
            </div>
          ) : (
            filteredEntries.map((entry) => (
              <div key={entry.id} className={styles.entryCard}>
                {entry.poster_path && (
                  <img
                    src={`https://image.tmdb.org/t/p/w300${entry.poster_path}`}
                    alt={entry.title}
                  />
                )}
                <div className={styles.entryInfo}>
                  <h4>{entry.title}</h4>
                  <p className={styles.year}>{entry.release_date?.substring(0, 4)}</p>
                  {entry.vote_average && (
                    <p className={styles.rating}>⭐ {entry.vote_average.toFixed(1)}</p>
                  )}
                  <button
                    onClick={() => handleRemoveMovie(entry.id)}
                    className={styles.removeBtn}
                  >
                    ❌ Remover
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
