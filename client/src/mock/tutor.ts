export type TTutor = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  photoURL?: string;
  address?: {
    city?: string;
    neighborhood?: string;
    street?: string;
    zipCode?: string;
  };
};

export const mockTutor: TTutor = {
  id: 'u1',
  name: 'João Silva',
  email: 'joao.silva@example.com',
  phone: '(21) 90000-0000',
  photoURL: undefined,
  address: {
    city: 'São Paulo',
    neighborhood: 'Centro',
    street: 'Rua Fictícia, 123',
    zipCode: '01000-000',
  },
};
