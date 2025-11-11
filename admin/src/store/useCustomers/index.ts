import { dbFirestore } from '@/services/firebase/client-settings';

import { FIREBASE } from '@/paths';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  Timestamp,
  updateDoc,
  query,
  where,
  getDocs,
} from 'firebase/firestore';
import { create } from 'zustand';

import { setLoadingState } from '../helpers/setStates';
import { useAuth } from '../useAuth';
import { TState, TActions, ICustomer } from './types';

export const useCustomer = create<TState & TActions>((set) => ({
  errors: {} as TState['errors'],
  loading: {} as TState['loading'],

  customers: [],

  async setCustomer(data) {
    const { currentUser } = useAuth.getState();

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, ...rest } = data;
    const dataDB = { ...rest, createdAt: Timestamp.now(), updatedAt: Timestamp.now() };

    const basePath = FIREBASE.COLLECTIONS.COMPANY_CUSTOMERS(currentUser?.companyRef.id ?? '');

    setLoadingState(useCustomer, 'setCustomer', true);
    try {
      if (data?.id) {
        const docRef = doc(dbFirestore, `${basePath}/${data.id}`);
        await updateDoc(docRef, dataDB);
      } else {
        const docRef = collection(dbFirestore, basePath);
        await addDoc(docRef, dataDB);
      }
    } finally {
      setLoadingState(useCustomer, 'setCustomer', false);
    }
  },

  async deleteCustomer(customerId: string) {
    const { currentUser } = useAuth.getState();
    const basePath = FIREBASE.COLLECTIONS.COMPANY_CUSTOMERS(currentUser?.companyRef.id ?? '');
    const docRef = doc(dbFirestore, `${basePath}/${customerId}`);
    await deleteDoc(docRef);
  },

  async ensureBalcaoCustomer() {
    const { currentUser } = useAuth.getState();

    if (!currentUser?.companyRef) {
      console.error('Usuário não autenticado');
      return null;
    }

    const companyId = currentUser.companyRef.id;
    const basePath = FIREBASE.COLLECTIONS.COMPANY_CUSTOMERS(companyId);
    const customerRef = collection(dbFirestore, basePath);

    try {
      const q = query(customerRef, where('name', '==', 'Balcão'));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        const data = doc.data() as ICustomer;
        console.log('Cliente Balcão encontrado:', doc.id);
        return {
          id: doc.id,
          name: data.name,
          phone: data.phone,
          document: data.document,
          address: data.address,
        };
      }

      const doubleCheckQuery = query(customerRef, where('name', '==', 'Balcão'));
      const doubleCheckSnapshot = await getDocs(doubleCheckQuery);

      if (!doubleCheckSnapshot.empty) {
        const doc = doubleCheckSnapshot.docs[0];
        const data = doc.data() as ICustomer;

        return {
          id: doc.id,
          name: data.name,
          phone: data.phone,
          document: data.document,
          address: data.address,
        };
      }

      const newCustomer = {
        name: 'Balcão',
        phone: '',
        document: '',
        address: {
          zipCode: '',
          city: '',
          neighborhood: '',
          street: '',
          complement: '',
          referencie: '',
        },
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      const docRef = await addDoc(customerRef, newCustomer);

      return {
        id: docRef.id,
        name: newCustomer.name,
        phone: newCustomer.phone,
        document: newCustomer.document,
        address: newCustomer.address,
      };
    } catch (error) {
      console.error('Erro ao criar/verificar cliente Balcão:', error);
      return null;
    }
  },

  startListenerCostumers() {
    const currentUser = useAuth.getState().currentUser;

    if (!currentUser?.companyRef) return null;

    const companyId = currentUser.companyRef.id;

    const customerRef = collection(dbFirestore, FIREBASE.COLLECTIONS.COMPANY_CUSTOMERS(companyId));

    const unsubscribe = onSnapshot(customerRef, (snapshot) => {
      const dataCustomer: Array<ICustomer> = [];

      snapshot.forEach((doc) => {
        const data = doc.data() as ICustomer;
        dataCustomer.push({
          id: doc.id,
          name: data.name,
          document: data?.document ?? '',
          address: {
            city: data.address?.city ?? '',
            zipCode: data.address?.zipCode ?? '',
            complement: data.address?.complement ?? '',
            neighborhood: data.address?.neighborhood ?? '',
            referencie: data.address?.referencie ?? '',
            street: data.address?.street ?? '',
          },
          phone: data.phone ?? '',
        });
      });

      set({ customers: dataCustomer });
    });

    return unsubscribe;
  },
}));
