export type TProcedureType = 'Banho' | 'Tosa' | 'Veterinário' | 'Castração' | 'Tratamento';

export type TProcedureRequest = {
  petId: string;
  tutorId: string;
  type: TProcedureType;
  notes?: string;
  date?: string; // ISO date
  clinicId?: string;
};

export const procedureTypes: TProcedureType[] = ['Banho', 'Tosa', 'Veterinário', 'Castração', 'Tratamento'];
