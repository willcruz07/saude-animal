import { dbFirestore, firebaseAuth } from '@/services/firebase/client-settings';
import { getFirebaseErrorMessageTranslation } from '@/services/firebase/translate';

import { deleteCookie, setCookie } from '@/hook/useCookies';
import { generateJWT } from '@/jwt';
import { FIREBASE, KEYS } from '@/paths';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut as signOutFirebase } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { StoreApi, UseBoundStore, create } from 'zustand';

import { setErrorState, setLoadingState } from '../helpers/setStates';
import { IUser, TActions, TState } from './types';

export const useAuth: UseBoundStore<StoreApi<TState & TActions>> = create<TState & TActions>((set) => ({
  currentUser: null,
  errors: {} as TState['errors'],
  loading: {} as TState['loading'],

  async checkAuth() {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    setLoadingState(useAuth, 'checkAuth', true);

    onAuthStateChanged(firebaseAuth, async (user) => {
      if (!user) {
        deleteCookie(KEYS.COOKIES.USER_SESSIONS);
        return set({ currentUser: null });
      }

      await getUser(user?.uid ?? '')
        .then((user) => {
          set({ currentUser: user });
        })
        .finally(() => {
          setLoadingState(useAuth, 'checkAuth', false);
        });
    });
  },

  async signIn({ email, password }) {
    setLoadingState(useAuth, 'signIn', true);
    setErrorState(useAuth, 'signIn', '');

    await signInWithEmailAndPassword(firebaseAuth, email, password)
      .then(async (result) => {
        const token = await generateJWT({
          uuid: result.user.uid,
          email: result.user.email,
        });

        setCookie({
          key: KEYS.COOKIES.USER_SESSIONS,
          value: token,
        });

        await getUser(result?.user?.uid ?? '').then((user) => {
          set({ currentUser: user });
        });
      })
      .catch((error) => {
        setLoadingState(useAuth, 'signIn', false);
        setErrorState(useAuth, 'signIn', getFirebaseErrorMessageTranslation(error, 'Verifique o email e a senha'));
      });
  },

  async signOut() {
    deleteCookie(KEYS.COOKIES.USER_SESSIONS);
    await signOutFirebase(firebaseAuth);
  },

  cancelLoading() {
    setLoadingState(useAuth, 'signIn', false);
    setLoadingState(useAuth, 'signOut', false);
  },
}));

async function getUser(userId: string): Promise<IUser | null> {
  if (!userId) return null;

  const docRef = doc(dbFirestore, FIREBASE.COLLECTIONS.USERS, userId);
  try {
    const userDoc = await getDoc(docRef);

    if (userDoc.exists()) {
      const user = userDoc.data() as IUser;
      return {
        uid: user.uid,
        email: user.email,
        name: user.name,
        role: user.role,
        companyRef: user.companyRef,
      };
    }
    return null;
  } catch (error) {
    console.error(error);
    return null;
  }
}
