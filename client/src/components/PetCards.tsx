'use client';

import Image from 'next/image';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

import type { TPet } from '@/mock/pets';
import type { TProcedureType } from '@/mock/procedures';
import type { TRequestStatus } from '@/store/useRequests/types';
import dayjs from 'dayjs';
import { CalendarDays, ClipboardList, MapPin, PawPrint } from 'lucide-react';

export type PetCardItem = {
  id: string;
  pet?: TPet;
  clinicName?: string;
  type: TProcedureType | string;
  status: TRequestStatus | string;
  date?: string; // ISO date
};

type Props = {
  items: PetCardItem[];
  onItemClick?: (id: string) => void;
};

function statusBadgeClass(status: string) {
  return status === 'Confirmado'
    ? 'bg-emerald-600 text-white'
    : status === 'Cancelado'
      ? 'bg-red-600 text-white'
      : status === 'Contato necessário'
        ? 'bg-amber-500 text-white'
        : 'bg-yellow-500 text-white';
}

export function PetCards({ items, onItemClick }: Props) {
  return (
    <div className="flex flex-col gap-4">
      {items.map((item) => {
        const pet = item.pet;
        const ageYears = pet?.birthday ? dayjs().diff(dayjs(pet.birthday), 'year') : null;
        return (
          <Card
            key={item.id}
            className="cursor-pointer rounded-2xl border-0 bg-white shadow-[0_10px_30px_rgba(0,0,0,0.08)] ring-1 ring-black/5"
            onClick={() => onItemClick?.(item.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="relative h-14 w-14 overflow-hidden rounded-xl ring-1 ring-black/5">
                  <Image
                    src={
                      pet?.thumbnailURL ??
                      (pet?.species === 'Gato'
                        ? 'https://cdn2.thecatapi.com/images/bpc.jpg'
                        : 'https://images.dog.ceo/breeds/labrador/n02099712_3668.jpg')
                    }
                    alt={`Foto de ${pet?.name ?? 'Pet'}`}
                    fill
                    className="object-cover"
                    sizes="56px"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-medium">{pet?.name ?? 'Pet'}</h3>
                      <p className="text-xs text-muted-foreground">
                        <ClipboardList className="mr-1 inline h-3 w-3" /> {item.type} •{' '}
                        <MapPin className="mr-1 inline h-3 w-3" /> {item.clinicName ?? 'Clínica'}
                      </p>
                    </div>
                    <Badge className={statusBadgeClass(String(item.status))}>{item.status}</Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {ageYears !== null && (
                      <Badge variant="secondary" className="rounded-full px-2 py-0.5 text-xs">
                        {ageYears} {ageYears === 1 ? 'ano' : 'anos'}
                      </Badge>
                    )}
                    {pet?.species && (
                      <Badge variant="secondary" className="rounded-full px-2 py-0.5 text-xs">
                        {pet.species}
                      </Badge>
                    )}
                    {item.date && (
                      <Badge variant="secondary" className="rounded-full px-2 py-0.5 text-xs">
                        <CalendarDays className="mr-1 inline h-3 w-3" /> {new Date(item.date).toLocaleString('pt-BR')}
                      </Badge>
                    )}
                    <Badge variant="secondary" className="rounded-full px-2 py-0.5 text-xs">
                      <PawPrint className="mr-1 inline h-3 w-3" /> {pet?.breed ?? ''}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
