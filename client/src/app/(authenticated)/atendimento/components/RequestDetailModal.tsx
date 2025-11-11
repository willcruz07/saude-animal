'use client';

import Image from 'next/image';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';

import { mockClinics } from '@/mock/clinics';
import { mockPets } from '@/mock/pets';
import { type TRequest } from '@/store/useRequests/types';
import {
  CalendarDays,
  ClipboardList,
  PawPrint,
  Building2,
  Phone,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Clock,
  MapPin,
  ArrowLeft,
  Star,
} from 'lucide-react';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: TRequest | null;
};

function normalizePhoneToWhatsapp(phone?: string) {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  // Assume Brasil (55) se não houver código.
  const withCountry = digits.length <= 11 ? `55${digits}` : digits;
  return withCountry;
}

export function RequestDetailModal({ open, onOpenChange, request }: Props) {
  const pet = request ? mockPets.find((p) => p.id === request.petId) : null;
  const clinic = request ? mockClinics.find((c) => c.uid === request.clinicId) : null;

  const whatsappPhone = normalizePhoneToWhatsapp(clinic?.phone);
  const message = request
    ? `Olá, gostaria de acompanhar meu atendimento do pet ${pet?.name ?? ''} para ${request.type}${
        request.date ? ` em ${new Date(request.date).toLocaleString('pt-BR')}` : ''
      }. Obrigado!`
    : '';
  const whatsappURL = `https://api.whatsapp.com/send?phone=${whatsappPhone}&text=${encodeURIComponent(message)}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="h-[100vh] w-[100vw] max-w-[100vw] overflow-hidden p-0 sm:rounded-none">
        <div className="flex h-full w-full flex-col">
          <div className="relative h-40 w-full">
            <Image
              src={clinic?.thumbnailURL ?? '/img/auth-hero.jpg'}
              alt={clinic?.name ?? 'Clínica'}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 420px, 600px"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/20 to-transparent" />
            <div className="absolute left-2 top-2 flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full bg-white/70 text-gray-700 backdrop-blur hover:bg-white"
                aria-label="Voltar"
                onClick={() => onOpenChange(false)}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </div>
            <div className="absolute bottom-2 left-2 right-2">
              <div className="flex items-end justify-between">
                <div>
                  <h3 className="text-base font-semibold tracking-tight text-white/95 drop-shadow">
                    {clinic?.name ?? 'Clínica'}
                  </h3>
                  <p className="mt-0.5 text-xs text-white/80 drop-shadow">
                    <MapPin className="mr-1 inline h-4 w-4" />
                    {clinic?.address?.street ? `${clinic.address.street}, ` : ''}
                    {clinic?.address?.neighborhood ? `${clinic.address.neighborhood} • ` : ''}
                    {clinic?.address?.city ?? ''}
                  </p>
                </div>
                <div className="flex items-center gap-1 rounded-full bg-white/80 px-2 py-1 text-xs text-gray-700 backdrop-blur">
                  <Star className="h-3.5 w-3.5 text-emerald-500" />
                  <span>4.8</span>
                </div>
              </div>
            </div>
          </div>

          {/* Conteúdo rolável em formato label-valor */}
          {request && (
            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-3">
              {/* Pet */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <PawPrint className="h-4 w-4" /> <span>Pet</span>
                </div>
                <div className="text-sm font-medium">{pet?.name ?? '-'}</div>
              </div>

              {/* Procedimento */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <ClipboardList className="h-4 w-4" /> <span>Procedimento</span>
                </div>
                <div className="text-sm font-medium">{request.type}</div>
              </div>

              {/* Status com cor e ícone */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="h-4 w-4" /> <span>Status</span>
                </div>
                <div className="text-sm font-medium">
                  {(() => {
                    const s = request.status;
                    if (s === 'Confirmado') {
                      return (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                          <CheckCircle2 className="h-4 w-4" /> {s}
                        </span>
                      );
                    }
                    if (s === 'Cancelado') {
                      return (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
                          <XCircle className="h-4 w-4" /> {s}
                        </span>
                      );
                    }
                    if (s === 'Contato necessário') {
                      return (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                          <AlertCircle className="h-4 w-4" /> {s}
                        </span>
                      );
                    }
                    return (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700">
                        <Clock className="h-4 w-4" /> {s}
                      </span>
                    );
                  })()}
                </div>
              </div>

              {/* Data */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CalendarDays className="h-4 w-4" /> <span>Data</span>
                </div>
                <div className="text-sm font-medium">
                  {request.date ? new Date(request.date).toLocaleString('pt-BR') : '-'}
                </div>
              </div>

              {/* Período */}
              {request.period && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="h-4 w-4" /> <span>Período</span>
                  </div>
                  <div className="text-sm font-medium">{request.period}</div>
                </div>
              )}

              {/* Clínica */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Building2 className="h-4 w-4" /> <span>Clínica</span>
                </div>
                <div className="text-sm font-medium">{clinic?.name ?? '-'}</div>
              </div>

              {/* Observações */}
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <ClipboardList className="h-4 w-4" /> <span>Observações</span>
                </div>
                <div className="text-sm font-medium">{request.notes ?? '-'}</div>
              </div>

              {/* Botão WhatsApp abaixo das informações */}
              <div className="pt-2">
                <Button className="w-full" asChild>
                  <a href={whatsappURL} target="_blank" rel="noreferrer">
                    <Phone className="mr-1 h-4 w-4" /> WhatsApp da clínica
                  </a>
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
