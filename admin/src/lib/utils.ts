import { IColumnDragData } from '@/components/Kanban/BoardColumn';
import { IOrderDragData } from '@/components/Kanban/OrderCard';
import { IAppointmentDragData } from '@/components/VetKanban/VetAppointmentCard';

import { Active, DataRef, Over } from '@dnd-kit/core';
import { type ClassValue, clsx } from 'clsx';
import dayjs from 'dayjs';
import { twMerge } from 'tailwind-merge';

type DraggableData = IColumnDragData | IOrderDragData | IAppointmentDragData;

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function omit<T extends object, K extends keyof T>(obj: T, key: K): Omit<T, K> {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { [key]: _, ...rest } = obj;
  return rest;
}

export function hasDraggableData<T extends Active | Over>(
  entry: T | null | undefined,
): entry is T & {
  data: DataRef<DraggableData>;
} {
  if (!entry) {
    return false;
  }

  const data = entry.data.current;

  if (data?.type === 'Column' || data?.type === 'Order' || data?.type === 'Appointment') {
    return true;
  }

  return false;
}

export const removeMask = (value: string) => {
  value = value.replace(/\D/g, '');
  return value;
};

export const formattedPhone = (value: string) => {
  if (value) {
    value = removeMask(value);
    value = value.replace(/(\d{2})(\d)/, '($1) $2');
    value = value.length < 14 ? value.replace(/(\d{4})(\d)/, '$1-$2') : value.replace(/(\d{5})(\d)/, '$1-$2');
    return value;
  }
  return '';
};

export const formattedCurrency = (value: number | string | undefined, exitNumber?: boolean): string | number => {
  if (!value) {
    return exitNumber ? 0 : '0,00';
  }

  if (typeof value === 'number') {
    value = value.toString();

    if (value.split('.')[1] === undefined) {
      value += '00';
    } else if (value.split('.')[1].length === 1) {
      value += '0';
    }
  }

  value = value.replace(/\D/g, '');
  value = value.replace(/(\d)(\d{2})$/, '$1,$2');
  value = value.replace(/(?=(\d{3})+(\D))\B/g, '.');

  if (exitNumber) {
    return Number(value.replace('.', '').replace(',', '.'));
  }

  return value;
};

// Função para formatação de moeda mais simples usada nos componentes financeiros
export const formatCurrency = (value: number, abbreviated?: boolean): string => {
  if (!value && value !== 0) {
    return 'R$ 0,00';
  }

  if (abbreviated) {
    if (value >= 1000000) {
      return `R$ ${(value / 1000000).toFixed(1)}M`;
    }
    if (value >= 1000) {
      return `R$ ${(value / 1000).toFixed(1)}K`;
    }
  }

  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export const formattedInputTime = (value: string) => {
  if (value) {
    value = removeMask(value);
    value = value.length === 1 && (value as any) > 2 ? '2' : value;
    value =
      value.length === 2 && value.substring(0, 1) === '2' && Number(value.substring(1, 2)) > 3
        ? `${value.substring(0, 1)}3`
        : value;
    value = value.length === 3 && Number(value.substring(2, 3)) > 5 ? `${value.substring(0, 2)}5` : value;
    value = value.replace(/(\d{2})(\d)/, '$1:$2');
    return value;
  }
  return '';
};

export const formattedCPForCNPJ = (value: string) => {
  value = removeMask(value);
  if (value.length <= 11) {
    value = value.replace(/(\d{3})(\d)/, '$1.$2');
    value = value.replace(/(\d{3})(\d)/, '$1.$2');
    value = value.replace(/(\d{3})(\d)/, '$1-$2');
    return value;
  }

  value = value.replace(/(\d{2})(\d)/, '$1.$2');
  value = value.replace(/(\d{3})(\d)/, '$1.$2');
  value = value.replace(/(\d{3})(\d)/, '$1/$2');
  value = value.replace(/(\d{4})(\d)/, '$1-$2');
  return value;
};

export const formattedZipCode = (value: string) => {
  value = removeMask(value);
  return value.replace(/(\d{5})(\d)/, '$1-$2');
};

export const isPromise = <T>(value: any): value is Promise<T> => {
  return value instanceof Promise;
};

export const formatFirebaseDateToDate = (dateFirebase: any): Date => {
  if (dateFirebase && typeof dateFirebase?.seconds === 'number') {
    return dayjs.unix(dateFirebase.seconds).toDate();
  }

  if (dateFirebase && typeof dateFirebase?._seconds === 'number') {
    return dayjs.unix(dateFirebase._seconds).toDate();
  }

  if (dateFirebase) return dateFirebase;

  return new Date();
};
