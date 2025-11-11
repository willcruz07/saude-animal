import { useMemo, useRef } from 'react';

type AppointmentStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
type AnimalSpecies = 'DOG' | 'CAT' | 'BIRD' | 'RABBIT' | 'OTHER';
type ServiceType = 'CONSULTATION' | 'VACCINATION' | 'GROOMING' | 'SURGERY' | 'EXAM';

interface Appointment {
  id: string;
  createdAt: Date;
  status: AppointmentStatus;
  species: AnimalSpecies;
  breed: string;
  type: ServiceType;
}

export interface VetDashboardMetrics {
  todayAppointments: number;
  weekAppointments: number;
  monthAppointments: number;

  pendingAppointments: number; // SCHEDULED + IN_PROGRESS
  completedAppointments: number; // COMPLETED

  totalAppointments: number;

  appointmentsByStatus: Record<AppointmentStatus, number>;
  appointmentsByType: Record<ServiceType, number>;
  speciesCounts: Record<AnimalSpecies, number>;
  topBreeds: Array<{ breed: string; count: number }>;

  appointmentsTrend: Array<{ date: string; value: number; appointments: number }>;
}

function seedMockAppointments(now: Date): Appointment[] {
  const breeds: Record<AnimalSpecies, string[]> = {
    DOG: ['SRD', 'Labrador', 'Poodle', 'Bulldog', 'Golden'],
    CAT: ['SRD', 'Siamês', 'Persa', 'Maine Coon', 'Sphynx'],
    BIRD: ['Calopsita', 'Periquito', 'Canário'],
    RABBIT: ['Mini Rex', 'Holland Lop'],
    OTHER: ['Iguana', 'Hamster'],
  };

  const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

  const mock: Appointment[] = [];
  let idCounter = 1;

  const pushAppt = (
    daysAgo: number,
    status: AppointmentStatus,
    species: AnimalSpecies,
    type: ServiceType,
  ) => {
    const createdAt = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
    const breed = pick(breeds[species]);
    mock.push({
      id: `APT-${idCounter++}`,
      createdAt,
      status,
      species,
      breed,
      type,
    });
  };

  // Populate last 30 days with a variety of appointments
  const statuses: AppointmentStatus[] = ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW'];
  const speciesList: AnimalSpecies[] = ['DOG', 'CAT', 'BIRD', 'RABBIT', 'OTHER'];
  const types: ServiceType[] = ['CONSULTATION', 'VACCINATION', 'GROOMING', 'SURGERY', 'EXAM'];

  for (let d = 0; d < 30; d++) {
    const countToday = d === 0 ? 10 : Math.max(2, Math.floor(Math.random() * 6));
    for (let i = 0; i < countToday; i++) {
      const status = pick(statuses);
      const species = pick(speciesList);
      const type = pick(types);
      pushAppt(d, status, species, type);
    }
  }

  // Ensure we have a few completed for today
  for (let i = 0; i < 5; i++) pushAppt(0, 'COMPLETED', pick(speciesList), pick(types));
  // And a few scheduled for today
  for (let i = 0; i < 4; i++) pushAppt(0, 'SCHEDULED', pick(speciesList), pick(types));
  // One in-progress
  pushAppt(0, 'IN_PROGRESS', 'DOG', 'CONSULTATION');

  return mock;
}

export function useVetDashboardMetrics(): VetDashboardMetrics {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  // Persist a single mock dataset for the app lifetime
  const mockRef = useRef<Appointment[] | null>(null);
  if (!mockRef.current) {
    mockRef.current = seedMockAppointments(now);
  }
  const appointments = mockRef.current!;

  return useMemo(() => {
    const today = appointments.filter((a) => a.createdAt >= todayStart);
    const week = appointments.filter((a) => a.createdAt >= weekStart);
    const month = appointments.filter((a) => a.createdAt >= monthStart);

    const statusCounts: Record<AppointmentStatus, number> = {
      SCHEDULED: 0,
      IN_PROGRESS: 0,
      COMPLETED: 0,
      CANCELLED: 0,
      NO_SHOW: 0,
    };

    const typeCounts: Record<ServiceType, number> = {
      CONSULTATION: 0,
      VACCINATION: 0,
      GROOMING: 0,
      SURGERY: 0,
      EXAM: 0,
    };

    const speciesCounts: Record<AnimalSpecies, number> = {
      DOG: 0,
      CAT: 0,
      BIRD: 0,
      RABBIT: 0,
      OTHER: 0,
    };

    appointments.forEach((a) => {
      statusCounts[a.status]++;
      typeCounts[a.type]++;
      speciesCounts[a.species]++;
    });

    // Top breeds by frequency
    const breedMap = new Map<string, number>();
    appointments.forEach((a) => {
      breedMap.set(a.breed, (breedMap.get(a.breed) || 0) + 1);
    });
    const topBreeds = Array.from(breedMap.entries())
      .map(([breed, count]) => ({ breed, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Appointments trend for last 7 days
    const appointmentsTrend: Array<{ date: string; value: number; appointments: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
      const dayAppointments = appointments.filter((a) => a.createdAt >= dayStart && a.createdAt < dayEnd);
      appointmentsTrend.push({
        date: date.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' }),
        value: dayAppointments.length,
        appointments: dayAppointments.length,
      });
    }

    return {
      todayAppointments: today.length,
      weekAppointments: week.length,
      monthAppointments: month.length,
      pendingAppointments: statusCounts.SCHEDULED + statusCounts.IN_PROGRESS,
      completedAppointments: statusCounts.COMPLETED,
      totalAppointments: appointments.length,
      appointmentsByStatus: statusCounts,
      appointmentsByType: typeCounts,
      speciesCounts,
      topBreeds,
      appointmentsTrend,
    };
  }, [appointments, todayStart, weekStart, monthStart, now]);
}