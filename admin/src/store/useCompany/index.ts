import { dbFirestore } from '@/services/firebase/client-settings';
import { uploadFileStorageFirebase } from '@/services/firebase/storage';

import { FIREBASE } from '@/paths';
import { collection, doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { create } from 'zustand';

import { useAuth } from '../useAuth';
import { companyModel, ICompany, TActions, TState } from './types';

export const useCompany = create<TState & TActions>((set) => ({
  companyData: companyModel,
  companies: [],

  startListenerCompanyData() {
    const currentUser = useAuth.getState().currentUser;

    if (!currentUser?.companyRef) return null;

    const docRef = currentUser?.companyRef;

    const unsubscribe = onSnapshot(docRef, (snapshot) => {
      const data = snapshot.data() as ICompany;
      set({
        companyData: {
          about: data?.about ?? '',
          plan: data?.plan ?? 'FREE',
          role: data?.role ?? 'COMPANY',
          planExpiresAt: data?.planExpiresAt,
          colors: {
            background: data?.colors?.background ?? '',
            contrast1: data?.colors?.contrast1 ?? '',
            contrast2: data?.colors?.contrast2 ?? '',
            fontText: data?.colors?.fontText ?? '',
            fontTitle: data?.colors?.fontTitle ?? '',
            lines: data?.colors?.lines ?? '',
            primary: data?.colors?.primary ?? '',
            secondary: data?.colors?.secondary ?? '',
            warning: data?.colors?.warning ?? '',
            warningText: data?.colors?.warningText ?? '',
          },
          deliveryFeeByNeighborhood: data?.deliveryFeeByNeighborhood ?? false,
          document: data?.document ?? '',
          email: data?.email ?? '',
          isActive: data?.isActive ?? false,
          logoURL: data?.logoURL ?? '',
          name: data?.name ?? '',
          phone: data?.phone ?? '',
          phone1: data?.phone1 ?? '',
          phone2: data?.phone2 ?? '',
          socialNetwork: {
            facebook: data.socialNetwork?.facebook ?? '',
            instagram: data.socialNetwork?.instagram ?? '',
            twitter: data.socialNetwork?.twitter ?? '',
          },
          thumbnailURL: data?.thumbnailURL ?? '',
          workDays: {
            friday: {
              end: data?.workDays?.friday?.end ?? '',
              isOpen: data?.workDays?.friday?.isOpen ?? false,
              start: data?.workDays?.friday?.start ?? '',
            },
            sunday: {
              end: data?.workDays?.sunday?.end ?? '',
              isOpen: data?.workDays?.sunday?.isOpen ?? false,
              start: data?.workDays?.sunday?.start ?? '',
            },
            monday: {
              end: data?.workDays?.monday?.end ?? '',
              isOpen: data?.workDays?.monday?.isOpen ?? false,
              start: data?.workDays?.monday?.start ?? '',
            },
            tuesday: {
              end: data?.workDays?.tuesday?.end ?? '',
              isOpen: data?.workDays?.tuesday?.isOpen ?? false,
              start: data?.workDays?.tuesday?.start ?? '',
            },
            thursday: {
              end: data?.workDays?.thursday?.end ?? '',
              isOpen: data?.workDays?.thursday?.isOpen ?? false,
              start: data?.workDays?.thursday?.start ?? '',
            },
            saturday: {
              end: data?.workDays?.saturday?.end ?? '',
              isOpen: data?.workDays?.saturday?.isOpen ?? false,
              start: data?.workDays?.saturday?.start ?? '',
            },
            wednesday: {
              end: data?.workDays?.wednesday?.end ?? '',
              isOpen: data?.workDays?.wednesday?.isOpen ?? false,
              start: data?.workDays?.wednesday?.start ?? '',
            },
          },
          uid: snapshot?.id,
          address: {
            city: data?.address?.city ?? '',
            complement: data?.address?.complement ?? '',
            mapLink: data?.address?.mapLink ?? '',
            neighborhood: data?.address?.neighborhood ?? '',
            referencie: data?.address?.referencie ?? '',
            street: data?.address?.street ?? '',
            zipCode: data?.address?.zipCode ?? '',
          },
          deliveryFee: data.deliveryFee ?? [],
          paymentMethods: data.paymentMethods ?? [],
          discountCoupons: data.discountCoupons ?? [],
        },
      });
    });

    return unsubscribe;
  },

  startListenerCompanies() {
    const docRef = collection(dbFirestore, FIREBASE.COLLECTIONS.COMPANIES);

    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        const data: Array<ICompany> = [];

        snapshot.forEach((doc) => {
          const dataDB = doc.data() as ICompany;

          data.push({
            uid: doc.id,
            about: dataDB?.about ?? '',
            colors: dataDB?.colors ?? null,
            deliveryFeeByNeighborhood: dataDB?.deliveryFeeByNeighborhood ?? false,
            document: dataDB?.document ?? '',
            isActive: dataDB?.isActive ?? false,
            logoURL: dataDB?.logoURL ?? '',
            name: dataDB?.name ?? '',
            phone: dataDB?.phone ?? '',
            phone1: dataDB?.phone1 ?? '',
            phone2: dataDB?.phone2 ?? '',
            email: dataDB?.email ?? '',
            socialNetwork: dataDB?.socialNetwork ?? null,
            thumbnailURL: dataDB?.thumbnailURL ?? '',
            workDays: dataDB?.workDays ?? null,
            createdAt: dataDB?.createdAt,
            updatedAt: dataDB?.updatedAt,
            role: dataDB?.role ?? 'COMPANY',
            plan: dataDB?.plan ?? 'FREE',
            planExpiresAt: dataDB?.planExpiresAt,
            address: {
              city: dataDB?.address?.city ?? '',
              complement: dataDB?.address?.complement ?? '',
              mapLink: dataDB?.address?.mapLink ?? '',
              neighborhood: dataDB?.address?.neighborhood ?? '',
              referencie: dataDB?.address?.referencie ?? '',
              street: dataDB?.address?.street ?? '',
              zipCode: dataDB?.address?.zipCode ?? '',
            },
            deliveryFee: dataDB?.deliveryFee ?? '',
            paymentMethods: dataDB?.paymentMethods ?? '',
            discountCoupons: dataDB?.discountCoupons ?? [],
          });
        });

        set({ companies: data });
      },
      (error) => {
        console.log(error, 'Err');
      },
    );

    return unsubscribe;
  },

  async setCompanyData(data) {
    if (!data?.uid) return;

    const docRef = doc(dbFirestore, FIREBASE.COLLECTIONS.COMPANIES, data?.uid ?? '');

    try {
      const updates: Partial<ICompany> = { ...data };

      if (typeof data?.logoURL === 'object') {
        const url = await uploadFileStorageFirebase({
          file: data.logoURL,
          path: `${data.uid}/logo-${data.logoURL.name}`,
        }).catch((error) => {
          console.log(error, 'logo');
          return '';
        });

        updates.logoURL = url;
      }

      if (typeof data?.thumbnailURL === 'object') {
        const url = await uploadFileStorageFirebase({
          file: data.thumbnailURL,
          path: `${data.uid}/thumbnail-${data.thumbnailURL.name}`,
        }).catch((error) => {
          console.log(error, 'thumbnail');
          return '';
        });

        updates.thumbnailURL = url;
      }

      const companyData: ICompany = {
        about: updates?.about ?? '',
        name: updates?.name ?? '',
        document: updates?.document ?? '',
        colors: updates?.colors ?? null,
        deliveryFeeByNeighborhood: updates?.deliveryFeeByNeighborhood ?? false,
        deliveryFee: updates?.deliveryFee ?? [],
        paymentMethods: updates?.paymentMethods ?? [],
        discountCoupons: updates?.discountCoupons ?? [],
        socialNetwork: updates?.socialNetwork ?? null,
        thumbnailURL: updates.thumbnailURL ?? '',
        workDays: updates?.workDays ?? null,
        address: updates?.address ?? null,
        plan: updates?.plan ?? 'FREE',
        planExpiresAt: updates?.planExpiresAt ?? null,
        role: updates?.role ?? 'COMPANY',
        isActive: updates?.isActive ?? false,
        logoURL: updates?.logoURL ?? '',
        email: updates?.email ?? '',
        phone: updates?.phone ?? '',
        phone1: updates?.phone1 ?? '',
        phone2: updates.phone2 ?? '',
        updatedAt: new Date(),
      };

      await updateDoc(docRef, companyData as any);

      set({ companyData: data });
    } catch (error) {
      console.log(error, 'error');
    }
  },
}));
