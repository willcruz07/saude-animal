import { IAddress } from '@/models/appTypes';

import { Unsubscribe } from 'firebase/firestore';

export type TActions = {
  setCompanyData(data: ICompany): Promise<void>;
  startListenerCompanies(): Unsubscribe;
  startListenerCompanyData(): Unsubscribe | null;
};

export const companyModel = {
  name: '',
  about: '',
  email: '',
  colors: {
    background: '',
    fontText: '',
    fontTitle: '',
    lines: '',
    primary: '',
    secondary: '',
    contrast1: '',
    contrast2: '',
    warning: '',
    warningText: '',
  },
  deliveryFeeByNeighborhood: false,
  document: '',
  isActive: true,
  role: 'COMPANY' as const,
  plan: 'FREE' as const,
  logoURL: '',
  phone: '',
  phone1: '',
  phone2: '',
  thumbnailURL: '',
  socialNetwork: {
    facebook: '',
    instagram: '',
    twitter: '',
  },
  workDays: {
    sunday: {
      isOpen: false,
      end: '',
      start: '',
    },
    monday: {
      isOpen: false,
      end: '',
      start: '',
    },
    tuesday: {
      isOpen: false,
      end: '',
      start: '',
    },
    wednesday: {
      isOpen: false,
      end: '',
      start: '',
    },
    thursday: {
      isOpen: false,
      end: '',
      start: '',
    },
    friday: {
      isOpen: false,
      end: '',
      start: '',
    },
    saturday: {
      isOpen: false,
      end: '',
      start: '',
    },
  },
  address: {
    city: '',
    complement: '',
    mapLink: '',
    neighborhood: '',
    referencie: '',
    street: '',
    zipCode: '',
  },
  deliveryFee: [],
  paymentMethods: [],
  discountCoupons: [],
} satisfies ICompany;

export type TState = {
  companyData: ICompany;
  companies: Array<ICompany>;
};

export interface ICompany {
  uid?: string;
  about: string;
  name: string;
  document: string;
  createdAt?: Date;
  updatedAt?: Date;
  colors: IColors | null;
  phone: string;
  phone1: string;
  phone2: string;
  email: string;
  deliveryFeeByNeighborhood: boolean;
  logoURL: string | File;
  thumbnailURL: string | File;
  isActive: boolean;
  role?: 'COMPANY' | 'SUPER_ADMIN'; // Novo campo para determinar tipo de acesso
  plan?: 'FREE' | 'BASIC' | 'PREMIUM'; // Plano de pagamento da empresa
  planExpiresAt?: Date | null; // Data de expiração do plano
  socialNetwork: ISocialNetwork | null;
  workDays: IWorkDays | null;
  address: ICompanyAddress | null;
  deliveryFee: Array<IPaymentAndFee>;
  paymentMethods: Array<IPaymentAndFee>;
  discountCoupons: Array<IDiscountCoupon>;
}

interface ICompanyAddress extends IAddress {
  mapLink: string;
}

export interface IColors {
  background: string;
  lines: string;
  fontTitle: string;
  fontText: string;
  primary: string;
  secondary: string;
  contrast1: string;
  contrast2: string;
  warning: string;
  warningText: string;
}

interface ISocialNetwork {
  facebook: string;
  instagram: string;
  twitter: string;
}

interface IWorkDays {
  sunday: IWorkDayDetail;
  monday: IWorkDayDetail;
  tuesday: IWorkDayDetail;
  wednesday: IWorkDayDetail;
  thursday: IWorkDayDetail;
  friday: IWorkDayDetail;
  saturday: IWorkDayDetail;
}

export interface IWorkDayDetail {
  end: string;
  start: string;
  isOpen: boolean;
}

export interface IPaymentAndFee {
  id: string;
  name: string;
  value: number;
}

export interface IDiscountCoupon {
  id: string;
  name: string;
  percent: number;
  expireDate: Date;
}
