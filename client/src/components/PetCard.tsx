'use client';

import Image from 'next/image';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/pt-br';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { type TPet } from '@/mock/pets';

dayjs.extend(relativeTime);
dayjs.locale('pt-br');

type Props = {
  pet: TPet;
  actions?: React.ReactNode;
  onClick?: () => void;
  className?: string;
};

function getAgeLabel(birthday?: string) {
  if (!birthday) return 'Idade —';
  const b = dayjs(birthday);
  if (!b.isValid()) return 'Idade —';
  const years = dayjs().diff(b, 'year');
  if (years >= 1) return `${years} ano${years > 1 ? 's' : ''}`;
  const months = dayjs().diff(b, 'month');
  return `${months} mês${months > 1 ? 'es' : ''}`;
}

export function PetCard({ pet, actions, onClick, className }: Props) {
  const ageLabel = getAgeLabel(pet.birthday);

  return (
    <Card
      className={`rounded-2xl border-0 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5 ${className ?? ''}`}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <div className="relative h-14 w-14 overflow-hidden rounded-xl ring-1 ring-black/5">
            {pet.thumbnailURL ? (
              <Image src={pet.thumbnailURL} alt={pet.name} fill className="object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-muted text-xs text-muted-foreground">
                Sem foto
              </div>
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold">{pet.name}</h3>
                <p className="text-xs text-muted-foreground">
                  {pet.species}
                  {pet.breed ? ` • ${pet.breed}` : ''}
                </p>
              </div>
              <Badge className="bg-emerald-50 text-emerald-700">{ageLabel}</Badge>
            </div>
            {pet.healthNotes && (
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{pet.healthNotes}</p>
            )}
          </div>
        </div>

        {actions && <div className="mt-3 flex items-center justify-end gap-2">{actions}</div>}
      </CardContent>
    </Card>
  );
}