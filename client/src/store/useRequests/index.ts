import { v4 as uuidv4 } from 'uuid';
import { create } from 'zustand';

import type { TActions, TRequest, TRequestStatus, TState } from './types';

// Importante: usar dados estáticos para evitar diferenças entre SSR e cliente
const initialRequests: TRequest[] = [
  {
    id: 'req-1',
    petId: 'p1',
    tutorId: 'u1',
    type: 'Veterinário',
    notes: 'Check-up anual',
    date: '2025-01-15T10:00:00.000Z',
    period: 'Manhã',
    clinicId: 'c2',
    status: 'Confirmado',
    createdAt: '2025-01-10T12:00:00.000Z',
  },
  {
    id: 'req-2',
    petId: 'p2',
    tutorId: 'u1',
    type: 'Tosa',
    notes: 'Padrão curto',
    date: '2025-01-14T15:00:00.000Z',
    period: 'Tarde',
    clinicId: 'c1',
    status: 'Pendente',
    createdAt: '2025-01-14T09:00:00.000Z',
  },
];

export const useRequests = create<TState & TActions>((set, get) => ({
  requests: initialRequests,

  addRequest(req) {
    const newReq: TRequest = {
      id: uuidv4(),
      ...req,
      status: 'Pendente',
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ requests: [newReq, ...s.requests] }));
    return newReq;
  },

  updateStatus(id: string, status: TRequestStatus) {
    set((s) => ({ requests: s.requests.map((r) => (r.id === id ? { ...r, status } : r)) }));
  },

  listByTutor(tutorId: string) {
    return get().requests.filter((r) => r.tutorId === tutorId);
  },
}));
