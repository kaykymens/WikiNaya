import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { WatchlistEntry } from '@/types';

// Adicionar filme na watchlist
export async function addWatchlistEntry(
  playlistId: string,
  movie: any,
  category: string,
  userId: string
): Promise<string> {
  const entryRef = collection(db, 'watchlist_entries');

  const newEntry: Partial<WatchlistEntry> = {
    playlistId,
    movieId: movie.id,
    title: movie.title || movie.name,
    poster_path: movie.poster_path,
    overview: movie.overview,
    release_date: movie.release_date || '',
    vote_average: movie.vote_average || 0,
    category: category as any,
    addedBy: userId,
    addedAt: serverTimestamp() as any,
  };

  const docRef = await addDoc(entryRef, newEntry);
  return docRef.id;
}

// Listar filmes da playlist
export async function getWatchlistEntries(
  playlistId: string
): Promise<WatchlistEntry[]> {
  const q = query(
    collection(db, 'watchlist_entries'),
    where('playlistId', '==', playlistId)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  } as WatchlistEntry));
}

// Remover filme da watchlist
export async function removeWatchlistEntry(entryId: string): Promise<void> {
  await deleteDoc(doc(db, 'watchlist_entries', entryId));
}

// Atualizar filme (categoria, rating, emoji)
export async function updateWatchlistEntry(
  entryId: string,
  updates: Partial<WatchlistEntry>
): Promise<void> {
  const entryRef = doc(db, 'watchlist_entries', entryId);
  await updateDoc(entryRef, {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

// Avaliar filme
export async function rateMovie(
  entryId: string,
  rating: number,
  emoji?: string
): Promise<void> {
  await updateWatchlistEntry(entryId, {
    rating,
    emoji,
  });
}
