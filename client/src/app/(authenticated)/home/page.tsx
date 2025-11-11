/* eslint-disable react/no-unescaped-entities */
'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { Input } from '@/components/Input';
import { PetCards } from '@/components/PetCards';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

import { generateAvatar } from '@/lib/utils';

import { useGeolocation } from '@/hook/useGeolocation';
import { mockClinics, TClinic } from '@/mock/clinics';
import { mockPets } from '@/mock/pets';
import { mockTutor } from '@/mock/tutor';
import { useAuthClient } from '@/store/useAuthClient';
import { useRequests } from '@/store/useRequests';
import {
  Bell,
  LogOut,
  MapPin,
  Search,
  PawPrint,
  HeartPulse,
  Droplet,
  Syringe,
  CalendarDays,
  ChevronRight,
  ChevronLeft,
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

export default function HomePage() {
  const router = useRouter();
  const { getCurrentPosition } = useGeolocation();
  const { currentUser, signOut } = useAuthClient();

  const { listByTutor } = useRequests();
  const tutorRequests = listByTutor(mockTutor.id);

  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [search, setSearch] = useState('');
  const [notifications] = useState<number>(1);
  const [selectedPetId, setSelectedPetId] = useState<string>(mockPets[0]?.id ?? '');
  const selectedPet = useMemo(() => mockPets.find((p) => p.id === selectedPetId), [selectedPetId]);
  const [avatarUrl] = useState(() => generateAvatar());
  type PetCard = { url: string; source: 'cat' | 'dog'; tip: string; title: string };
  const [petCards, setPetCards] = useState<PetCard[]>([]);
  const [loadingPets, setLoadingPets] = useState(false);
  const [featuredMedia, setFeaturedMedia] = useState<{ dog: string; cat: string; bird: string }>({
    dog: '',
    cat: '',
    bird: '',
  });

  type FeaturedCase = {
    id: string;
    animal: string;
    procedure: string;
    title: string;
    imageUrl: string;
    clinic: TClinic;
  };

  const featuredCases = useMemo<FeaturedCase[]>(() => {
    const uns = {
      horse:
        'https://images.unsplash.com/photo-1463748465553-80db1e6ff830?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=880',
      rabbit:
        'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=687',
      hamster:
        'https://plus.unsplash.com/premium_photo-1723541849330-cab9c6ed74d4?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1112',
      turtle:
        'https://images.unsplash.com/photo-1597776941486-054bf5529210?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1098',
      fish: 'https://media.istockphoto.com/id/1396618726/pt/foto/swimming-rudd-fish.webp?s=2048x2048&w=is&k=20&c=vapMoJm8UtwEYHA7akOkw0vPzpQm6yaLv87gYdMkFVE=',
      lizard:
        'https://images.unsplash.com/photo-1615798763618-183906cd14b2?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1331',
      ferret:
        'https://plus.unsplash.com/premium_photo-1663050689215-e2f4f493811c?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=687',
    };
    const dogUrl =
      featuredMedia.dog ||
      'https://images.unsplash.com/photo-1518717758536-85ae29035b6d?q=80&w=1200&auto=format&fit=crop';
    const catUrl =
      featuredMedia.cat ||
      'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?q=80&w=1200&auto=format&fit=crop';
    const birdUrl =
      featuredMedia.bird ||
      'https://media.istockphoto.com/id/1822697192/pt/foto/golden-parakeet-couple.webp?s=2048x2048&w=is&k=20&c=KDCHLivbYOqxjWyGXzRZW_RLM4yBdOrmJrWcJyftNr8=';
    const clinics = [mockClinics[0], mockClinics[1], mockClinics[2], mockClinics[3]].filter(Boolean) as TClinic[];
    const pickClinic = (i: number) => clinics[i % clinics.length];

    return [
      {
        id: 'f1',
        animal: 'Cão',
        procedure: 'Atendimento',
        title: 'Atendimento para o Leco, mais um doginho feliz.',
        imageUrl: dogUrl,
        clinic: pickClinic(1),
      },
      {
        id: 'f2',
        animal: 'Gato',
        procedure: 'Vacinação',
        title: 'Vacinação do Bruninho.',
        imageUrl: catUrl,
        clinic: pickClinic(0),
      },
      {
        id: 'f3',
        animal: 'Pássaro',
        procedure: 'Procedimento',
        title: 'Avaliação e cuidados pós-procedimento.',
        imageUrl: birdUrl,
        clinic: pickClinic(3),
      },
      {
        id: 'f4',
        animal: 'Cavalo',
        procedure: 'Exame',
        title: 'Exame clínico de rotina.',
        imageUrl: uns.horse,
        clinic: pickClinic(2),
      },
      {
        id: 'f5',
        animal: 'Coelho',
        procedure: 'Banho',
        title: 'Banho e checagem de pelagem.',
        imageUrl: uns.rabbit,
        clinic: pickClinic(0),
      },
      {
        id: 'f6',
        animal: 'Hamster',
        procedure: 'Consulta',
        title: 'Consulta rápida de bem-estar.',
        imageUrl: uns.hamster,
        clinic: pickClinic(1),
      },
      {
        id: 'f7',
        animal: 'Tartaruga',
        procedure: 'Tratamento',
        title: 'Tratamento para casco saudável.',
        imageUrl: uns.turtle,
        clinic: pickClinic(2),
      },
      {
        id: 'f8',
        animal: 'Peixe',
        procedure: 'Acompanhamento',
        title: 'Acompanhamento do aquário e água.',
        imageUrl: uns.fish,
        clinic: pickClinic(3),
      },
      {
        id: 'f9',
        animal: 'Lagarto',
        procedure: 'Tosa',
        title: 'Cuidados com a pele e hidratação.',
        imageUrl: uns.lizard,
        clinic: pickClinic(2),
      },
      {
        id: 'f10',
        animal: 'Furão',
        procedure: 'Cirurgia',
        title: 'Procedimento ambulatorial bem-sucedido.',
        imageUrl: uns.ferret,
        clinic: pickClinic(1),
      },
    ];
  }, [featuredMedia]);

  const filteredRequests = tutorRequests.sort((a, b) => {
    const ad = a.date ? new Date(a.date).getTime() : 0;
    const bd = b.date ? new Date(b.date).getTime() : 0;
    return bd - ad;
  });

  useEffect(() => {
    getCurrentPosition()
      .then((pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      })
      .catch(() => setCoords(null));
  }, []);

  useEffect(() => {
    const tips = [
      'Mantenha água fresca disponível o dia todo.',
      'Brinque 15 minutos por dia para reduzir o estresse.',
      'Escove pelos 2–3x por semana para evitar nós.',
      'Vacinas em dia garantem prevenção contra doenças.',
      'Atenção aos dentes: escovação semanal ajuda muito.',
      'Caminhadas diárias melhoram o humor e a saúde.',
    ];

    async function fetchPets() {
      setLoadingPets(true);
      try {
        const [catsRes, dogsRes] = await Promise.all([
          fetch('https://api.thecatapi.com/v1/images/search?limit=6').then((r) => r.json()),
          fetch('https://dog.ceo/api/breeds/image/random/6').then((r) => r.json()),
        ]);

        const cats: PetCard[] = (catsRes || []).map((c: any, idx: number) => ({
          url: c?.url,
          source: 'cat',
          tip: tips[(idx + 1) % tips.length],
          title: 'Curiosidades dos gatos',
        }));

        const dogs: PetCard[] = ((dogsRes?.message as string[]) || []).map((d: string, idx: number) => ({
          url: d,
          source: 'dog',
          tip: tips[(idx + 3) % tips.length],
          title: 'Cuidados com cães',
        }));

        setPetCards([...cats, ...dogs]);
      } catch (e) {
        setPetCards([]);
      } finally {
        setLoadingPets(false);
      }
    }

    fetchPets();
  }, []);

  // Media para cards de Destaques
  useEffect(() => {
    (async () => {
      try {
        const [dogRes, catRes] = await Promise.all([
          fetch('https://dog.ceo/api/breeds/image/random').then((r) => r.json()),
          fetch('https://api.thecatapi.com/v1/images/search?limit=1').then((r) => r.json()),
        ]);
        const dogUrl = dogRes?.message || '';
        const catUrl = (Array.isArray(catRes) ? catRes[0]?.url : '') || '';
        const birdUrl =
          'https://media.istockphoto.com/id/1822697192/pt/foto/golden-parakeet-couple.webp?s=2048x2048&w=is&k=20&c=KDCHLivbYOqxjWyGXzRZW_RLM4yBdOrmJrWcJyftNr8=';
        setFeaturedMedia({ dog: dogUrl, cat: catUrl, bird: birdUrl });
      } catch (e) {
        setFeaturedMedia({ dog: '', cat: '', bird: '' });
      }
    })();
  }, []);

  const sortedClinics = useMemo(() => {
    const filtered = mockClinics.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));
    if (!coords) return filtered;
    return filtered
      .map((c) => {
        const cl = c?.address?.latitude;
        const cg = c?.address?.longitude;
        const distance = cl && cg ? haversineDistance(coords, { lat: cl, lng: cg }) : Infinity;
        return { ...c, distance } as TClinic & { distance: number };
      })
      .sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
  }, [coords, search]);

  const categories = [
    { key: 'bath', label: 'Banho' },
    { key: 'groom', label: 'Tosa' },
    { key: 'castration', label: 'Castração' },
    { key: 'treatment', label: 'Tratamento' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-md px-4 pb-24">
        {/* Header */}
        <div className="flex items-center justify-between py-4">
          {/* Left: Avatar + texts */}
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-muted">
              {currentUser?.photoURL ? (
                <Image src={currentUser.photoURL} alt="Avatar" fill className="object-cover" />
              ) : (
                <Image src={avatarUrl} alt="Avatar" fill className="object-cover" />
              )}
            </div>
            <div className="leading-tight">
              <p className="text-xs text-muted-foreground">Bem-vindo</p>
              <p className="text-base font-semibold">{currentUser?.name ?? mockTutor.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" aria-label="Notificações" className="relative">
              <Bell className="h-5 w-5" />
              {notifications > 0 && (
                <span className="absolute -right-0.5 -top-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] text-destructive-foreground">
                  {notifications}
                </span>
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Sair"
              onClick={async () => {
                await signOut();
                try {
                  await fetch('/api/session', { method: 'DELETE' });
                } catch (error) {
                  console.log(error);
                }
                router.replace('/login');
              }}
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
          {mockPets.map((p) => (
            <button
              key={`seg-${p.id}`}
              onClick={() => setSelectedPetId(p.id)}
              className={`rounded-full px-3 py-1.5 text-xs transition-all ${
                selectedPetId === p.id
                  ? 'bg-primary/10 text-primary ring-1 ring-primary/20'
                  : 'bg-muted text-muted-foreground ring-1 ring-black/5'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>

        <Card className="mb-4 rounded-2xl border-0 shadow-[0_12px_32px_rgba(0,0,0,0.08)]">
          <CardContent className="p-0">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-500">
              <div
                className="absolute inset-0 opacity-20"
                style={{ background: 'radial-gradient(1200px 300px at 0% 0%, rgba(255,255,255,0.4), transparent)' }}
              />
              <div className="p-5 text-white">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm">
                    <PawPrint className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs/4 opacity-85">Resumo de saúde</p>
                    <h2 className="text-lg font-semibold tracking-tight">{selectedPet?.name ?? 'Seu pet'}</h2>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-white/10 p-3 backdrop-blur-sm">
                    <div className="flex items-center gap-2 text-white">
                      <HeartPulse className="h-4 w-4" />
                      <span className="text-xs/4">Cardio</span>
                    </div>
                    <p className="mt-2 text-sm font-medium">Estável</p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-3 backdrop-blur-sm">
                    <div className="flex items-center gap-2 text-white">
                      <Droplet className="h-4 w-4" />
                      <span className="text-xs/4">Hidratação</span>
                    </div>
                    <p className="mt-2 text-sm font-medium">Boa</p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-3 backdrop-blur-sm">
                    <div className="flex items-center gap-2 text-white">
                      <Syringe className="h-4 w-4" />
                      <span className="text-xs/4">Vacinas</span>
                    </div>
                    <p className="mt-2 text-sm font-medium">Em dia</p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs/4 opacity-85">
                    <CalendarDays className="h-4 w-4" />
                    Próxima consulta: 12/11/2024
                  </div>
                  <Button variant="secondary" className="bg-white text-emerald-700 hover:bg-white/90">
                    Ver detalhes
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Input
          value={search}
          label=""
          icon={<Search className="ml-4 h-4 w-4 text-gray-400" />}
          onChange={(e) => setSearch(e)}
          placeholder="Buscar clínicas ou serviços"
        />

        <div className="mb-3 mt-4 flex flex-wrap gap-2">
          {categories.map((c) => (
            <Badge key={c.key} variant="secondary" className="rounded-full px-3 py-1">
              <PawPrint className="mr-1 h-3 w-3" /> {c.label}
            </Badge>
          ))}
        </div>

        <Separator className="my-4" />

        <div className="mb-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-base font-semibold tracking-tight">Destaques</h3>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground"
                onClick={() => {
                  const scroller = document.getElementById('featured-scroller');
                  scroller?.scrollBy({ left: -320, behavior: 'smooth' });
                }}
                aria-label="Anterior"
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground"
                onClick={() => {
                  const scroller = document.getElementById('featured-scroller');
                  scroller?.scrollBy({ left: 320, behavior: 'smooth' });
                }}
                aria-label="Próximo"
              >
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>
          </div>
          <div id="featured-scroller" className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
            {featuredCases.map((fc) => (
              <div
                key={fc.id}
                className="relative h-[360px] min-w-[260px] snap-start overflow-hidden rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5"
              >
                <Image
                  src={fc.imageUrl}
                  alt={fc.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 260px, 340px"
                />
                <Badge variant="secondary" className="absolute left-2 top-2 rounded-full px-2 py-1 text-xs">
                  {fc.procedure}
                </Badge>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent p-3 text-white">
                  <p className="text-sm font-medium">{fc.title}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs/5 opacity-85">
                    <MapPin className="h-3 w-3" /> {fc.clinic?.name}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-base font-semibold tracking-tight">Curiosidades e cuidados</h3>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
              onClick={async () => {
                try {
                  setLoadingPets(true);
                  const tips = [
                    'Mantenha água fresca disponível o dia todo.',
                    'Brinque 15 minutos por dia para reduzir o estresse.',
                    'Escove pelos 2–3x por semana para evitar nós.',
                    'Vacinas em dia garantem prevenção contra doenças.',
                    'Atenção aos dentes: escovação semanal ajuda muito.',
                    'Caminhadas diárias melhoram o humor e a saúde.',
                  ];
                  const [catsRes, dogsRes] = await Promise.all([
                    fetch('https://api.thecatapi.com/v1/images/search?limit=6').then((r) => r.json()),
                    fetch('https://dog.ceo/api/breeds/image/random/6').then((r) => r.json()),
                  ]);
                  const cats = (catsRes || []).map((c: any, idx: number) => ({
                    url: c?.url,
                    source: 'cat' as const,
                    tip: tips[(idx + 1) % tips.length],
                    title: 'Curiosidades dos gatos',
                  }));
                  const dogs = ((dogsRes?.message as string[]) || []).map((d: string, idx: number) => ({
                    url: d,
                    source: 'dog' as const,
                    tip: tips[(idx + 3) % tips.length],
                    title: 'Cuidados com cães',
                  }));
                  setPetCards([...cats, ...dogs]);
                } catch {
                  setPetCards([]);
                } finally {
                  setLoadingPets(false);
                }
              }}
            >
              Atualizar
            </Button>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {loadingPets && <div className="h-44 min-w-[280px] animate-pulse rounded-2xl bg-muted" />}
            {!loadingPets &&
              petCards.map((pc, idx) => (
                <div
                  key={`pc-${idx}`}
                  className="relative h-44 min-w-[280px] overflow-hidden rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5"
                >
                  <Image
                    src={pc.url}
                    alt={pc.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 280px, 320px"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent p-3 text-white">
                    <p className="text-xs/5 opacity-85">{pc.title}</p>
                    <p className="text-sm font-medium">{pc.tip}</p>
                  </div>
                </div>
              ))}
          </div>
        </div>

        <h3 className="mb-2 text-base font-semibold tracking-tight">Consultas recentes</h3>
        <div className="felx mb-4 flex-col gap-2">
          <PetCards
            items={filteredRequests.map((r) => {
              const pet = mockPets.find((p) => p.id === r.petId);
              const clinic = mockClinics.find((c) => c.uid === r.clinicId);
              return {
                id: r.id,
                pet,
                clinicName: clinic?.name,
                type: r.type,
                status: r.status,
                date: r.date,
              };
            })}
            onItemClick={() => null}
          />
        </div>

        <div className="space-y-3">
          {sortedClinics.slice(0, 10).map((c) => (
            <Card
              key={c.uid}
              className="rounded-2xl border-0 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5"
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{c.name}</h3>
                    <p className="text-sm text-muted-foreground">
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
                    <Button className="mt-2" size="sm">
                      Solicitar no WhatsApp
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
