export type TClinic = {
  uid: string;
  name: string;
  address?: {
    city?: string;
    neighborhood?: string;
    street?: string;
    latitude?: number;
    longitude?: number;
  };
  phone?: string;
  thumbnailURL?: string;
  services?: Array<'Banho' | 'Tosa' | 'Veterinário' | 'Castração' | 'Tratamento'>;
};

export const mockClinics: TClinic[] = [
  {
    uid: 'c1',
    name: 'Pet Care Centro',
    address: {
      city: 'Teresopolis',
      neighborhood: 'Centro',
      street: 'Rua A, 100',
      latitude: -23.5489,
      longitude: -46.6388,
    },
    phone: '(21) 3333-0001',
    thumbnailURL: '/img/auth-hero.jpg',
    services: ['Banho', 'Tosa', 'Veterinário'],
  },
  {
    uid: 'c2',
    name: 'Clínica Vet',
    address: {
      city: 'Teresopolis',
      neighborhood: 'Paulista',
      street: 'Av. Paulista, 2000',
      latitude: -23.5617,
      longitude: -46.6558,
    },
    phone: '(21) 3333-0002',
    thumbnailURL: '/img/auth-hero.jpg',
    services: ['Veterinário', 'Tratamento'],
  },
  {
    uid: 'c3',
    name: 'Pet SPA',
    address: {
      city: 'Teresopolis',
      neighborhood: 'Moema',
      street: 'Rua Moema, 50',
      latitude: -23.6023,
      longitude: -46.6639,
    },
    phone: '(21) 3333-0003',
    thumbnailURL: '/img/auth-hero.jpg',
    services: ['Banho', 'Tosa', 'Castração'],
  },
  {
    uid: 'c4',
    name: 'Vet Saúde',
    address: {
      city: 'Teresopolis',
      neighborhood: 'Vila Olímpia',
      street: 'Rua Olimpíadas, 120',
      latitude: -23.5955,
      longitude: -46.6833,
    },
    phone: '(21) 3333-0004',
    thumbnailURL: '/img/auth-hero.jpg',
    services: ['Veterinário', 'Tratamento', 'Castração'],
  },
];
