import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { auth } from '@/config/firebase';
import { signOut, onAuthStateChanged } from 'firebase/auth';
import { getUserPlaylists, createPlaylist, getPlaylistByInviteCode, joinPlaylist } from '@/services/playlist';
import { Playlist, User } from '@/types';
import styles from '@/styles/dashboard.module.css';

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showJoinForm, setShowJoinForm] = useState(false);
  const [playlistName, setPlaylistName] = useState('');
  const [playlistDesc, setPlaylistDesc] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        router.push('/');
        return;
      }

      setUser({
        id: currentUser.uid,
        email: currentUser.email,
        name: currentUser.displayName || 'Usuário',
      });

      try {
        const userPlaylists = await getUserPlaylists(currentUser.uid);
        setPlaylists(userPlaylists);
      } catch (err) {
        console.error('Erro ao buscar playlists:', err);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [router]);

  const handleCreatePlaylist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setError('');
    try {
      const userData: User = {
        id: user.id,
        email: user.email,
        name: user.name,
      };

      const playlistId = await createPlaylist(
        user.id,
        userData,
        playlistName,
        playlistDesc
      );

      setPlaylistName('');
      setPlaylistDesc('');
      setShowCreateForm(false);

      const updatedPlaylists = await getUserPlaylists(user.id);
      setPlaylists(updatedPlaylists);
    } catch (err: any) {
      setError(err.message || 'Erro ao criar playlist');
    }
  };

  const handleJoinPlaylist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setError('');
    try {
      const playlist = await getPlaylistByInviteCode(inviteCode);
      if (!playlist) {
        setError('Código de convite inválido');
        return;
      }

      const userData: User = {
        id: user.id,
        email: user.email,
        name: user.name,
      };

      await joinPlaylist(playlist.id, user.id, userData);

      setInviteCode('');
      setShowJoinForm(false);

      const updatedPlaylists = await getUserPlaylists(user.id);
      setPlaylists(updatedPlaylists);
    } catch (err: any) {
      setError(err.message || 'Erro ao entrar na playlist');
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/');
  };

  if (loading) {
    return <div className={styles.loading}>Carregando...</div>;
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>🎬 WikiNaya</h1>
        <div className={styles.userInfo}>
          <span>{user?.name}</span>
          <button onClick={handleLogout} className={styles.logoutBtn}>
            Sair
          </button>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.titleSection}>
          <h2>Minhas Playlists</h2>
          <div className={styles.buttons}>
            <button
              className={styles.primaryBtn}
              onClick={() => setShowCreateForm(!showCreateForm)}
            >
              ➕ Criar Playlist
            </button>
            <button
              className={styles.secondaryBtn}
              onClick={() => setShowJoinForm(!showJoinForm)}
            >
              🔗 Entrar com Código
            </button>
          </div>
        </div>

        {error && <div className={styles.error}>{error}</div>}

        {showCreateForm && (
          <form onSubmit={handleCreatePlaylist} className={styles.form}>
            <h3>Nova Playlist</h3>
            <input
              type="text"
              placeholder="Nome da playlist"
              value={playlistName}
              onChange={(e) => setPlaylistName(e.target.value)}
              required
            />
            <textarea
              placeholder="Descrição (opcional)"
              value={playlistDesc}
              onChange={(e) => setPlaylistDesc(e.target.value)}
            />
            <div className={styles.formButtons}>
              <button type="submit" className={styles.primaryBtn}>
                Criar
              </button>
              <button
                type="button"
                className={styles.cancelBtn}
                onClick={() => setShowCreateForm(false)}
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        {showJoinForm && (
          <form onSubmit={handleJoinPlaylist} className={styles.form}>
            <h3>Entrar com Código</h3>
            <input
              type="text"
              placeholder="Digite o código (ex: A1B2C3)"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              maxLength={6}
              required
            />
            <div className={styles.formButtons}>
              <button type="submit" className={styles.primaryBtn}>
                Entrar
              </button>
              <button
                type="button"
                className={styles.cancelBtn}
                onClick={() => setShowJoinForm(false)}
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        <div className={styles.playlistsGrid}>
          {playlists.length === 0 ? (
            <div className={styles.emptyState}>
              <p>Nenhuma playlist ainda 😢</p>
              <p>Crie uma nova ou entre em uma com código!</p>
            </div>
          ) : (
            playlists.map((playlist) => (
              <Link key={playlist.id} href={`/playlist/${playlist.id}`}>
                <div className={styles.playlistCard}>
                  <h3>{playlist.name}</h3>
                  <p>{playlist.description}</p>
                  <div className={styles.cardFooter}>
                    <span className={styles.code}>{playlist.inviteCode}</span>
                    <span className={styles.members}>
                      👥 {Object.keys(playlist.members || {}).length}
                    </span>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
