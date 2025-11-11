import { useMemo, useRef, useState } from 'react';

export type AppointmentStatus = 'PENDING' | 'SCHEDULED' | 'IN_PROGRESS' | 'FINISHED' | 'CANCELLED';

export interface TutorAddress {
  street: string;
  number?: string;
  neighborhood: string;
  city: string;
  state?: string;
  postalCode?: string;
}

export interface TutorInfo {
  name: string;
  phone: string;
  email?: string;
  address: TutorAddress;
}

export type AnimalSpecies = 'DOG' | 'CAT' | 'BIRD' | 'RABBIT' | 'OTHER';

export interface PetInfo {
  name: string;
  species: AnimalSpecies;
  breed: string;
  ageYears?: number;
  weightKg?: number;
  notes?: string;
}

export type ServiceType = 'CONSULTATION' | 'VACCINATION' | 'GROOMING' | 'SURGERY' | 'EXAM';

export interface ProcedureInfo {
  type: ServiceType;
  description?: string;
  estimatedDurationMin?: number;
  cost?: number;
}

export interface Appointment {
  id: string;
  appointmentNumber: string;
  tutor: TutorInfo;
  pet: PetInfo;
  procedure: ProcedureInfo;
  status: AppointmentStatus;
  createdAt: Date;
  scheduledAt?: Date | null;
  scheduledPeriod?: DayPeriod | null;
  notes?: string;
}

export interface Column {
  id: AppointmentStatus;
  title: string;
}

export type DisplayMode = 'complete' | 'summary';

export type DayPeriod = 'MANHA' | 'TARDE' | 'NOITE';

function seedMockAppointments(now: Date): Appointment[] {
  const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

  const species: AnimalSpecies[] = ['DOG', 'CAT', 'BIRD', 'RABBIT', 'OTHER'];
  const dogBreeds = ['SRD', 'Labrador', 'Poodle', 'Bulldog', 'Golden', 'Shih Tzu'];
  const catBreeds = ['SRD', 'Siamês', 'Persa', 'Maine Coon'];
  const birdBreeds = ['Calopsita', 'Periquito', 'Canário'];
  const rabbitBreeds = ['Mini Rex', 'Holland Lop'];
  const otherBreeds = ['Iguana', 'Hamster'];
  const typeList: ServiceType[] = ['CONSULTATION', 'VACCINATION', 'GROOMING', 'SURGERY', 'EXAM'];
  const statusList: AppointmentStatus[] = ['PENDING', 'SCHEDULED', 'IN_PROGRESS', 'FINISHED', 'CANCELLED'];

  const breedFor = (s: AnimalSpecies) => {
    switch (s) {
      case 'DOG':
        return pick(dogBreeds);
      case 'CAT':
        return pick(catBreeds);
      case 'BIRD':
        return pick(birdBreeds);
      case 'RABBIT':
        return pick(rabbitBreeds);
      default:
        return pick(otherBreeds);
    }
  };

  const mock: Appointment[] = [];
  let idCounter = 1;

  for (let d = 0; d < 20; d++) {
    const count = d === 0 ? 10 : Math.max(3, Math.floor(Math.random() * 6));
    for (let i = 0; i < count; i++) {
      const createdAt = new Date(now.getTime() - d * 24 * 60 * 60 * 1000);
      const speciesPicked = pick(species);
      const typePicked = pick(typeList);
      const statusPicked = pick(statusList);

      let scheduledAt: Date | null = null;
      let scheduledPeriod: DayPeriod | null = null;
      if (statusPicked === 'SCHEDULED') {
        // schedule next day/within week
        const daysAhead = Math.floor(Math.random() * 7) + 1;
        scheduledAt = new Date(now.getTime() + daysAhead * 24 * 60 * 60 * 1000);
        scheduledAt.setHours(Math.floor(Math.random() * 8) + 9, [0, 30][Math.floor(Math.random() * 2)], 0, 0);
        scheduledPeriod = ['MANHA', 'TARDE', 'NOITE'][Math.floor(Math.random() * 3)] as DayPeriod;
      }

      mock.push({
        id: `APT-${idCounter}`,
        appointmentNumber: `A-${String(idCounter).padStart(4, '0')}`,
        tutor: {
          name: `Tutor ${idCounter}`,
          phone: `(11) 9${String(8000 + idCounter).padStart(4, '0')}-${String(1000 + idCounter).padStart(4, '0')}`,
          email: `tutor${idCounter}@email.com`,
          address: {
            street: `Rua ${idCounter}`,
            neighborhood: 'Centro',
            city: 'São Paulo',
            state: 'SP',
            postalCode: '01000-000',
          },
        },
        pet: {
          name: speciesPicked === 'DOG' ? `Rex ${idCounter}` : speciesPicked === 'CAT' ? `Mia ${idCounter}` : `Pet ${idCounter}`,
          species: speciesPicked,
          breed: breedFor(speciesPicked),
          ageYears: Math.floor(Math.random() * 12) + 1,
          weightKg: Math.round((Math.random() * 30 + 1) * 10) / 10,
        },
        procedure: {
          type: typePicked,
          description:
            typePicked === 'GROOMING'
              ? 'Banho e tosa completa'
              : typePicked === 'VACCINATION'
              ? 'Vacinação de rotina'
              : typePicked === 'SURGERY'
              ? 'Cirurgia de pequena complexidade'
              : typePicked === 'EXAM'
              ? 'Exames laboratoriais'
              : 'Consulta clínica geral',
          estimatedDurationMin: [20, 30, 45, 60, 90][Math.floor(Math.random() * 5)],
          cost: [80, 120, 180, 250, 400][Math.floor(Math.random() * 5)],
        },
        status: statusPicked,
        createdAt,
        scheduledAt,
        scheduledPeriod,
        notes: Math.random() > 0.7 ? 'Pet ansioso, preferir ambiente calmo.' : undefined,
      });
      idCounter++;
    }
  }

  // Guarantee some current IN_PROGRESS and PENDING
  for (let i = 0; i < 3; i++) {
    const idx = idCounter + i;
    mock.push({
      id: `APT-${idx}`,
      appointmentNumber: `A-${String(idx).padStart(4, '0')}`,
      tutor: {
        name: `Tutor ${idx}`,
        phone: `(11) 9${String(8500 + idx).padStart(4, '0')}-${String(1500 + idx).padStart(4, '0')}`,
        address: { street: `Rua ${idx}`, neighborhood: 'Centro', city: 'São Paulo' },
      },
      pet: { name: `Rex ${idx}`, species: 'DOG', breed: 'SRD' },
      procedure: { type: 'CONSULTATION', description: 'Consulta clínica geral', estimatedDurationMin: 30, cost: 120 },
      status: i % 2 === 0 ? 'IN_PROGRESS' : 'PENDING',
      createdAt: now,
      scheduledAt: null,
      scheduledPeriod: null,
    });
  }

  return mock;
}

export function useAppointmentsBoard() {
  const now = new Date();
  const mockRef = useRef<Appointment[] | null>(null);
  if (!mockRef.current) mockRef.current = seedMockAppointments(now);

  const [appointments, setAppointments] = useState<Appointment[]>(mockRef.current!);
  const [displayMode, setDisplayMode] = useState<DisplayMode>('complete');

  const columns: Column[] = useMemo(
    () => [
      { id: 'PENDING', title: 'Pendentes' },
      { id: 'SCHEDULED', title: 'Agendados' },
      { id: 'IN_PROGRESS', title: 'Em Atendimento' },
      { id: 'FINISHED', title: 'Finalizados' },
      { id: 'CANCELLED', title: 'Cancelados' },
    ],
    [],
  );

  const updateAppointmentStatus = (appointmentId: string, status: AppointmentStatus) => {
    setAppointments((prev) => prev.map((a) => (a.id === appointmentId ? { ...a, status } : a)));
    return Promise.resolve();
  };

  const updateAppointmentSchedule = (appointmentId: string, date: Date | null, period: DayPeriod | null) => {
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === appointmentId
          ? {
              ...a,
              scheduledAt: date ?? null,
              scheduledPeriod: period ?? null,
              status: date ? 'SCHEDULED' : a.status,
            }
          : a,
      ),
    );
    return Promise.resolve();
  };

  const updateAppointmentProcedure = (appointmentId: string, type: ServiceType, description?: string) => {
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === appointmentId
          ? {
              ...a,
              procedure: { ...a.procedure, type, description },
            }
          : a,
      ),
    );
    return Promise.resolve();
  };

  return {
    appointments,
    columns,
    setAppointments,
    updateAppointmentStatus,
    updateAppointmentSchedule,
    updateAppointmentProcedure,
    displayMode,
    setDisplayMode,
  };
}