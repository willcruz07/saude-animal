import { type ClassValue, clsx } from 'clsx';
import dayjs from 'dayjs';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function omit<T extends object, K extends keyof T>(obj: T, key: K): Omit<T, K> {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { [key]: _, ...rest } = obj;
  return rest;
}

export const removeMask = (value: string) => {
  value = value.replace(/\D/g, '');
  return value;
};

export function generateAvatar() {
  const id = Math.floor(Math.random() * 70) + 1;
  return `https://i.pravatar.cc/400?img=${id}`;
}

export const spaceString = (quantitySpace: number): string => {
  let space = '';

  let i = 0;

  while (i < quantitySpace) {
    space += ' ';
    i++;
  }

  return space;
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

export const hexToRgba = (hex: string, opacity: number): string => {
  hex = hex.replace('#', '');

  if (!/^[0-9A-Fa-f]{3}$|^[0-9A-Fa-f]{6}$/.test(hex)) {
    throw new Error('Formato hexadecimal inválido');
  }

  if (opacity < 0 || opacity > 1) {
    throw new Error('Opacidade deve estar entre 0 e 1');
  }

  if (hex.length === 3) {
    hex = hex
      .split('')
      .map((char) => char + char)
      .join('');
  }

  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};
