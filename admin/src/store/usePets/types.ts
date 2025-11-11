import { Timestamp, Unsubscribe } from 'firebase/firestore';

import { IDefaultStates } from '../helpers/setStates';

export type TState = IDefaultStates<TActions> & {
  pets: Array<IPet>;
};

export type TActions = {
  startListenerPets(): Unsubscribe | null;
  setPet(data: IPet): Promise<void>;
  deletePet(petId: string): Promise<void>;
};

export interface IPet {
  id: string;
  name: string;
  species: 'dog' | 'cat' | 'other';
  breed?: string;
  sex?: 'male' | 'female';
  age?: number; // in years
  weight?: number; // in kg
  color?: string;
  notes?: string;
  tutorId?: string;
  tutorName?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}