import { IAddress } from '@/models/appTypes';

import { Unsubscribe } from 'firebase/firestore';

import { IDefaultStates } from '../helpers/setStates';

export type TState = IDefaultStates<TActions> & {
  customers: Array<ICustomer>;
};

export type TActions = {
  startListenerCostumers(): Unsubscribe | null;
  setCustomer(data: ICustomer): Promise<void>;
  deleteCustomer(customerId: string): Promise<void>;
  ensureBalcaoCustomer(): Promise<ICustomer | null>;
};

export interface ICustomer {
  id: string;
  name: string;
  phone: string;
  address: IAddress;
  document: string;
}
