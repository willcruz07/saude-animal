import { dbFirestore, firebaseAuth } from '@/services/firebase/client-settings';
import { FIREBASE } from '@/paths';
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { create } from 'zustand';

import { TActions, TState, IUser } from './types';

export const useAuthClient = create<TState & TActions>((set) => ({
  currentUser: null,
  loading: false,
  error: null,

  async signInWithGoogle() {
    set({ loading: true, error: null });
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(firebaseAuth, provider);
      const user = result.user;

      const userDocRef = doc(dbFirestore, `${FIREBASE.COLLECTIONS.USERS}/${user.uid}`);
      const snap = await getDoc(userDocRef);
      if (!snap.exists()) {
        await setDoc(userDocRef, {
          uid: user.uid,
          name: user.displayName ?? '',
          email: user.email ?? '',
          photoURL: user.photoURL ?? '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(userDocRef, { updatedAt: serverTimestamp() }, { merge: true });
      }

      set({
        currentUser: {
          uid: user.uid,
          name: user.displayName ?? '',
          email: user.email ?? '',
          photoURL: user.photoURL ?? '',
        } as IUser,
        loading: false,
        error: null,
      });
    } catch (e: any) {
      set({ loading: false, error: e?.message ?? 'Falha ao autenticar com Google' });
    }
  },

  async signOut() {
    await signOut(firebaseAuth);
    set({ currentUser: null });
  },

  async signInWithEmail(email: string, password: string) {
    set({ loading: true, error: null });
    try {
      const cred = await signInWithEmailAndPassword(firebaseAuth, email, password);
      const user = cred.user;
      const userDocRef = doc(dbFirestore, `${FIREBASE.COLLECTIONS.USERS}/${user.uid}`);
      const snap = await getDoc(userDocRef);
      if (!snap.exists()) {
        await setDoc(userDocRef, {
          uid: user.uid,
          name: user.displayName ?? '',
          email: user.email ?? email,
          photoURL: user.photoURL ?? '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(userDocRef, { updatedAt: serverTimestamp() }, { merge: true });
      }
      set({
        currentUser: {
          uid: user.uid,
          name: user.displayName ?? '',
          email: user.email ?? email,
          photoURL: user.photoURL ?? '',
        },
        loading: false,
        error: null,
      });
    } catch (e: any) {
      set({ loading: false, error: e?.message ?? 'Falha ao entrar com email/senha' });
    }
  },

  async registerWithEmail(email: string, password: string, name?: string) {
    set({ loading: true, error: null });
    try {
      const cred = await createUserWithEmailAndPassword(firebaseAuth, email, password);
      if (name) {
        await updateProfile(cred.user, { displayName: name });
      }
      const user = cred.user;
      const userDocRef = doc(dbFirestore, `${FIREBASE.COLLECTIONS.USERS}/${user.uid}`);
      await setDoc(userDocRef, {
        uid: user.uid,
        name: name ?? user.displayName ?? '',
        email: user.email ?? email,
        photoURL: user.photoURL ?? '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      set({
        currentUser: {
          uid: user.uid,
          name: name ?? user.displayName ?? '',
          email: user.email ?? email,
          photoURL: user.photoURL ?? '',
        },
        loading: false,
        error: null,
      });
    } catch (e: any) {
      set({ loading: false, error: e?.message ?? 'Falha ao cadastrar com email/senha' });
    }
  },
}));

// Listener para manter sessão
onAuthStateChanged(firebaseAuth, async (user) => {
  if (!user) {
    useAuthClient.setState({ currentUser: null });
    return;
  }
  useAuthClient.setState({
    currentUser: {
      uid: user.uid,
      name: user.displayName ?? '',
      email: user.email ?? '',
      photoURL: user.photoURL ?? '',
    },
  });
});