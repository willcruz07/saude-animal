import { dbFirestore } from '@/services/firebase/client-settings';

import { FIREBASE } from '@/paths';
import { addDoc, collection, deleteDoc, doc, onSnapshot, Timestamp, updateDoc } from 'firebase/firestore';
import { create } from 'zustand';

import { setLoadingState } from '../helpers/setStates';
import { useAuth } from '../useAuth';
import { TState, TActions, IPet } from './types';

export const usePets = create<TState & TActions>((set) => ({
  errors: {} as TState['errors'],
  loading: {} as TState['loading'],

  pets: [],

  async setPet(data) {
    const { currentUser } = useAuth.getState();
    const companyId = currentUser?.companyRef?.id ?? '';
    const basePath = FIREBASE.COLLECTIONS.PETS(companyId);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, ...rest } = data;
    const dataDB = { ...rest, createdAt: Timestamp.now(), updatedAt: Timestamp.now() } as Omit<IPet, 'id'>;

    setLoadingState(usePets, 'setPet', true);
    try {
      if (data?.id) {
        const docRef = doc(dbFirestore, `${basePath}/${data.id}`);
        await updateDoc(docRef, dataDB as any);
      } else {
        const collectionRef = collection(dbFirestore, basePath);
        await addDoc(collectionRef, dataDB as any);
      }
    } finally {
      setLoadingState(usePets, 'setPet', false);
    }
  },

  async deletePet(petId: string) {
    const { currentUser } = useAuth.getState();
    const companyId = currentUser?.companyRef?.id ?? '';
    const basePath = FIREBASE.COLLECTIONS.PETS(companyId);
    const docRef = doc(dbFirestore, `${basePath}/${petId}`);
    await deleteDoc(docRef);
  },

  startListenerPets() {
    const { currentUser } = useAuth.getState();
    const companyId = currentUser?.companyRef?.id;
    if (!companyId) return null;

    const collectionRef = collection(dbFirestore, FIREBASE.COLLECTIONS.PETS(companyId));
    const unsubscribe = onSnapshot(collectionRef, (snapshot) => {
      const data: Array<IPet> = [];
      snapshot.forEach((docItem: any) => {
        const d = docItem.data() as IPet;
        data.push({...d, id: docItem.id});
      });
      set({ pets: data });
    });
    return unsubscribe;
  },
}));