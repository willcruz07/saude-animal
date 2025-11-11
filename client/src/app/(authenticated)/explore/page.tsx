'use client';

import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';

import { Input } from '@/components/Input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';

import { useGeolocation } from '@/hook/useGeolocation';
import { mockClinics, TClinic } from '@/mock/clinics';
import {
  Phone,
  MapPin,
  Search,
  ChevronRight,
  Droplet,
  Scissors,
  Syringe,
  PawPrint,
  Pill,
  Filter,
  ArrowLeft,
  Star,
} from 'lucide-react';

function haversineDistance(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371; // km
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const aCalc =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(aCalc), Math.sqrt(1 - aCalc));
  return R * c;
}

export default function ExplorePage() {
  const { getCurrentPosition } = useGeolocation();
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [activeClinic, setActiveClinic] = useState<TClinic | null>(null);

  useEffect(() => {
    getCurrentPosition()
      .then((pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }))
      .catch(() => setCoords(null));
  }, []);

  const categories = [
    { key: 'Todas', label: 'Todas', icon: Filter },
    { key: 'Banho', label: 'Banho', icon: Droplet },
    { key: 'Tosa', label: 'Tosa', icon: Scissors },
    { key: 'Castração', label: 'Castração', icon: Syringe },
    { key: 'Tratamento', label: 'Tratamento', icon: Pill },
    { key: 'Veterinário', label: 'Veterinário', icon: PawPrint },
  ];

  const clinics = useMemo(() => {
    const filtered = mockClinics.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));
    const byCategory = selectedCategory
      ? filtered.filter((c) => c.services?.includes(selectedCategory as any))
      : filtered;
    if (!coords) return byCategory;
    return byCategory
      .map((c) => {
        const cl = c?.address?.latitude;
        const cg = c?.address?.longitude;
        const distance = cl && cg ? haversineDistance(coords, { lat: cl, lng: cg }) : Infinity;
        return { ...c, distance } as TClinic & { distance: number };
      })
      .sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
  }, [coords, search, selectedCategory]);

  return (
    <div className="mx-auto max-w-md px-4 pb-24">
      <div className="sticky top-0 z-10 bg-background py-4">
        <Input
          label=""
          icon={<Search className="ml-4 h-4 w-4 text-gray-400" />}
          value={search}
          onChange={(e) => setSearch(e)}
          placeholder="Buscar clínicas ou serviços"
        />
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-center gap-2 pt-2">
        {categories.map((c) => {
          const active = c.key === 'Todas' ? selectedCategory === null : selectedCategory === c.key;
          return (
            <Badge
              key={c.key}
              variant="secondary"
              className={`flex items-center gap-1 rounded-full px-3 py-1 ${active ? 'bg-primary/10 text-primary ring-1 ring-primary/20' : ''}`}
              onClick={() => setSelectedCategory(c.key === 'Todas' ? null : active ? null : c.key)}
              aria-label={`Filtrar por ${c.label}`}
            >
              {c.icon && <c.icon className="h-3 w-3" />}
              {c.label}
            </Badge>
          );
        })}
      </div>

      <div className="space-y-3">
        {clinics.map((c) => (
          <Card
            key={c.uid}
            className="rounded-2xl border-0 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5"
          >
            <CardContent className="p-0">
              <div className="relative h-40 w-full overflow-hidden rounded-t-2xl">
                <Image
                  src={c.thumbnailURL ?? '/img/auth-hero.jpg'}
                  alt={c.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 420px, 600px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-black/10 to-transparent" />
                <div className="absolute left-2 top-2 flex gap-1">
                  {(c.services ?? []).slice(0, 2).map((s) => (
                    <Badge key={s} variant="secondary" className="rounded-full px-2 py-1 text-xs">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold tracking-tight">{c.name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      <MapPin className="mr-1 inline h-4 w-4" />
                      {c.address?.street ? `${c.address.street}, ` : ''}
                      {c.address?.neighborhood ? `${c.address.neighborhood} • ` : ''}
                      {c.address?.city ?? ''}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">
                      {typeof (c as any).distance === 'number' && (c as any).distance !== Infinity
                        ? `${(c as any).distance.toFixed(1)} km`
                        : '—'}
                    </p>
                    <Button size="sm" className="mt-2">
                      WhatsApp
                    </Button>
                  </div>
                </div>

                {/* Serviços listados */}
                {c.services && c.services.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {c.services.map((s) => (
                      <Badge key={s} variant="secondary" className="rounded-full px-3 py-1">
                        {s}
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="h-4 w-4" /> {c.phone ?? '—'}
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setActiveClinic(c)}>
                    Ver detalhes <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!activeClinic} onOpenChange={(o) => !o && setActiveClinic(null)}>
        <DialogContent className="mobile-modal z-[1101] w-screen overflow-y-auto border-0 bg-white p-0 shadow-[0_12px_40px_rgba(0,0,0,0.18)] ring-1 ring-black/5 sm:rounded-2xl">
          {activeClinic && (
            <div className="flex flex-col">
              <div className="relative h-40 w-full">
                <Image
                  src={activeClinic.thumbnailURL ?? '/img/auth-hero.jpg'}
                  alt={activeClinic.name}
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
                    onClick={() => setActiveClinic(null)}
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                </div>
                {/* <div className="absolute right-2 top-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full bg-white/70 text-gray-700 backdrop-blur hover:bg-white"
                    aria-label="Fechar"
                    onClick={() => setActiveClinic(null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div> */}

                <div className="absolute bottom-2 left-2 right-2">
                  <div className="flex items-end justify-between">
                    <div>
                      <h3 className="text-base font-semibold tracking-tight text-white/95 drop-shadow">
                        {activeClinic.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-white/80 drop-shadow">
                        <MapPin className="mr-1 inline h-4 w-4" />
                        {activeClinic.address?.street ? `${activeClinic.address.street}, ` : ''}
                        {activeClinic.address?.neighborhood ? `${activeClinic.address.neighborhood} • ` : ''}
                        {activeClinic.address?.city ?? ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 rounded-full bg-white/80 px-2 py-1 text-xs text-gray-700 backdrop-blur">
                      <Star className="h-3.5 w-3.5 text-emerald-500" />
                      <span>4.8</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4">
                <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="h-4 w-4" /> {activeClinic.phone ?? '—'}
                </div>
                <p className="break-words text-sm leading-relaxed text-gray-700">
                  Clínica veterinária moderna com foco em bem-estar animal, estrutura acolhedora e equipe
                  multidisciplinar. Atendimentos humanizados, procedimentos cirúrgicos, vacinação e cuidados
                  preventivos. Ambiente higienizado e tecnologia de ponta.
                </p>

                {activeClinic.services && activeClinic.services.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {activeClinic.services.map((s) => (
                      <Badge key={s} variant="secondary" className="rounded-full px-3 py-1">
                        {s}
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="mt-4">
                  <h4 className="mb-4 border-b pb-2 text-sm font-medium text-gray-900">Galeria</h4>
                  <div className="mt-2 flex flex-wrap justify-center gap-3 overflow-x-auto">
                    {[
                      'https://images.unsplash.com/photo-1644675272883-0c4d582528d8?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1074',
                      'https://images.unsplash.com/photo-1700665537604-412e89a285c3?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1172',
                      'https://plus.unsplash.com/premium_photo-1663039950073-187c977da2e9?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170',
                    ].map((src, i) => (
                      <div
                        key={i}
                        className="relative h-24 w-36 shrink-0 overflow-hidden rounded-xl ring-1 ring-black/5"
                      >
                        <Image src={src} alt={`Foto ${i + 1} da clínica`} fill className="object-cover" />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4">
                  <h4 className="mb-4 border-b pb-2 text-sm font-medium text-gray-900">Equipe</h4>
                  <div className="mt-2 flex flex-wrap justify-center gap-2 border-b pb-8">
                    {[
                      {
                        name: 'Dra. Ana Paula',
                        role: 'Clínica Geral',
                        photo:
                          'https://images.unsplash.com/photo-1556157382-97eda2d62296?q=80&w=600&auto=format&fit=crop',
                      },
                      {
                        name: 'Dr. Bruno Silva',
                        role: 'Cirurgião',
                        photo:
                          'https://images.unsplash.com/photo-1544723795-3fb6469f5b39?q=80&w=600&auto=format&fit=crop',
                      },
                      {
                        name: 'Dra. Carla Mendes',
                        role: 'Dermatologia',
                        photo:
                          'https://images.unsplash.com/photo-1527980965255-d3b416303d12?q=80&w=600&auto=format&fit=crop',
                      },
                    ].map((d) => (
                      <div
                        key={d.name}
                        className="flex shrink-0 items-center gap-3 rounded-xl bg-white p-2 shadow-[0_4px_16px_rgba(0,0,0,0.06)] ring-1 ring-black/5"
                      >
                        <div className="relative h-10 w-10 overflow-hidden rounded-full ring-1 ring-black/5">
                          <Image src={d.photo} alt={d.name} fill className="object-cover" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{d.name}</p>
                          <p className="text-xs text-muted-foreground">{d.role}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button size="sm" className="mt-4 w-full">
                    WhatsApp
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
