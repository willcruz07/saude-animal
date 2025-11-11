export type TRequestStatus = 'Pendente' | 'Confirmado' | 'Cancelado' | 'Contato necessário';

export type TRequest = {
  id: string;
  petId: string;
  tutorId: string;
  type: 'Banho' | 'Tosa' | 'Veterinário' | 'Castração' | 'Tratamento';
  notes?: string;
  date?: string; // ISO date
  period?: 'Manhã' | 'Tarde' | 'Noite';
  clinicId?: string;
  status: TRequestStatus;
  createdAt: string; // ISO date
};

export type TState = {
  requests: TRequest[];
};

export type TActions = {
  addRequest: (req: Omit<TRequest, 'id' | 'status' | 'createdAt'>) => TRequest;
  updateStatus: (id: string, status: TRequestStatus) => void;
  listByTutor: (tutorId: string) => TRequest[];
};
