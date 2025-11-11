import { DocumentReference } from 'firebase/firestore';

export type TActions = {
  signInWithGoogle(): Promise<void>;
  signOut(): Promise<void>;
  signInWithEmail(email: string, password: string): Promise<void>;
  registerWithEmail(email: string, password: string, name?: string): Promise<void>;
};

export type TState = {
  currentUser: IUser | null;
  loading: boolean;
  error: string | null;
};

export interface IUser {
  uid: string;
  name: string;
  email: string;
  photoURL?: string;
  companyRef?: DocumentReference;
  createdAt?: Date;
  updatedAt?: Date;
}