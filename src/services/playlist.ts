import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { Playlist, User } from '@/types';

// Gerar código de convite de 6 caracteres
function generateInviteCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// Criar nova playlist
export async function createPlaylist(
  userId: string,
  user: User,
  name: string,
  description: string
): Promise<string> {
  const inviteCode = generateInviteCode();
  const playlistRef = collection(db, 'playlists');

  const newPlaylist: Partial<Playlist> = {
    name,
    description,
    inviteCode,
    createdBy: userId,
    members: { [userId]: user },
    createdAt: serverTimestamp() as any,
    updatedAt: serverTimestamp() as any,
  };

  const docRef = await addDoc(playlistRef, newPlaylist);
  return docRef.id;
}

// Buscar playlist pelo código de convite
export async function getPlaylistByInviteCode(
  inviteCode: string
): Promise<Playlist | null> {
  const q = query(
    collection(db, 'playlists'),
    where('inviteCode', '==', inviteCode.toUpperCase())
  );

  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;

  const doc = snapshot.docs[0];
  return {
    id: doc.id,
    ...doc.data(),
  } as Playlist;
}

// Entrar em playlist com código
export async function joinPlaylist(
  playlistId: string,
  userId: string,
  user: User
): Promise<void> {
  const playlistRef = doc(db, 'playlists', playlistId);
  await updateDoc(playlistRef, {
    [`members.${userId}`]: user,
    updatedAt: serverTimestamp(),
  });
}

// Buscar playlist por ID
export async function getPlaylistById(playlistId: string): Promise<Playlist | null> {
  const docRef = doc(db, 'playlists', playlistId);
  const snapshot = await getDoc(docRef);

  if (!snapshot.exists()) return null;

  return {
    id: snapshot.id,
    ...snapshot.data(),
  } as Playlist;
}

// Listar playlists do usuário
export async function getUserPlaylists(userId: string): Promise<Playlist[]> {
  const q = query(
    collection(db, 'playlists'),
    where(`members.${userId}`, '!=', null)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  } as Playlist));
}
