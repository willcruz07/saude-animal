import { DocumentReference } from 'firebase/firestore';

import { IDefaultStates } from '../helpers/setStates';

export type TActions = {
  checkAuth(): Promise<void>;
  signIn(data: ISignInPayload): Promise<void>;
  signOut(): Promise<void>;
  cancelLoading(): void;
};

export type TState = IDefaultStates<TActions> & {
  currentUser: IUser | null;
};

export interface IUser {
  uid: string;
  name: string;
  email: string;
  role: TRoles;
  createdAt?: Date;
  updatedAt?: Date;
  companyRef: DocumentReference;
}

export interface ISignInPayload {
  email: string;
  password: string;
}

export type TRoles = 'MASTER' | 'SUPER_ADMIN' | 'ADMIN' | 'USER';
