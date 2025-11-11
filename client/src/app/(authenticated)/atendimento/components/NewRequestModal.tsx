'use client';

import { useEffect, useState, type ElementType, type ReactNode } from 'react';

import { DatePicker } from '@/components/DatePicker';
import { Input } from '@/components/Input';
import { Select } from '@/components/Select';
import { Stepper } from '@/components/Stepper';
import { TextArea } from '@/components/TextArea';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';

import { useGeolocation } from '@/hook/useGeolocation';
import { mockClinics } from '@/mock/clinics';
import { mockPets } from '@/mock/pets';
import { procedureTypes, TProcedureType } from '@/mock/procedures';
import { mockTutor, TTutor } from '@/mock/tutor';
import { useRequests } from '@/store/useRequests';
import dayjs from 'dayjs';
import { Building2, CalendarDays, CheckCircle2, ClipboardList, MapPin, PawPrint, Stars, User, X } from 'lucide-react';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function NewRequestModal({ open, onOpenChange }: Props) {
  const [step, setStep] = useState(0);
  const [selectedPetId, setSelectedPetId] = useState<string | null>(mockPets[0]?.id ?? null);
  const [tutor, setTutor] = useState<TTutor>(mockTutor);
  const [procedure, setProcedure] = useState<TProcedureType>(procedureTypes[0]);
  const [procedureNotes, setProcedureNotes] = useState('');
  const [procedureDate, setProcedureDate] = useState<Date | null>();
  const [preferredPeriod, setPreferredPeriod] = useState<'Manhã' | 'Tarde' | 'Noite' | null>(null);
  const [selectedClinicId, setSelectedClinicId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const { getCurrentPosition } = useGeolocation();
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    getCurrentPosition()
      .then((pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }))
      .catch(() => setCoords(null));
  }, [open]);

  function haversineDistance(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
    const toRad = (v: number) => (v * Math.PI) / 180;
    const R = 6371; // km
    const dLat = toRad(b.lat - a.lat);
    const dLon = toRad(b.lng - a.lng);
    const lat1 = toRad(a.lat);
    const lat2 = toRad(b.lat);
    const aCalc =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
    const c = 2 * Math.atan2(Math.sqrt(aCalc), Math.sqrt(1 - aCalc));
    return R * c;
  }

  const recommendedClinic = (() => {
    const byService = mockClinics.filter((c) => (c.services ?? []).includes(procedure));
    if (byService.length === 0) return null;
    if (!coords) return byService[0];
    let best: (typeof byService)[number] | null = null;
    let bestDist = Infinity;
    for (const c of byService) {
      const lat = c.address?.latitude;
      const lng = c.address?.longitude;
      if (typeof lat !== 'number' || typeof lng !== 'number') continue;
      const dist = haversineDistance(coords, { lat, lng });
      if (!best || dist < bestDist) {
        best = c;
        bestDist = dist;
      }
    }
    return best ?? byService[0];
  })();

  const { addRequest } = useRequests();

  function submit() {
    if (!selectedPetId || !selectedClinicId) return;
    addRequest({
      petId: selectedPetId,
      tutorId: mockTutor.id,
      type: procedure,
      notes: procedureNotes,
      date: procedureDate ? procedureDate.toISOString() : undefined,
      period: preferredPeriod ?? undefined,
      clinicId: selectedClinicId,
    });
    setSubmitted(true);
  }

  function SummaryChip({ icon: Icon, children }: { icon: ElementType; children: ReactNode }) {
    return (
      <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs shadow-[0_6px_18px_rgba(0,0,0,0.05)] ring-1 ring-black/5">
        <Icon className="h-3.5 w-3.5 text-emerald-600" /> {children}
      </span>
    );
  }

  const steps = ['Pet', 'Tutor', 'Procedimento', 'Clínica'];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="h-[100vh] w-[100vw] max-w-[100vw] overflow-hidden p-0 sm:rounded-none">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-4 py-3">
          <div className="flex items-center gap-2">
            <PawPrint className="h-5 w-5 text-emerald-600" />
            <span className="text-base font-semibold">Novo atendimento</span>
          </div>
          <Button variant="ghost" aria-label="Fechar" onClick={() => onOpenChange(false)}>
            <X className="h-5 w-5" />
          </Button>
        </div>
        <div className="flex h-[calc(100vh-56px)] flex-col overflow-y-auto px-4 py-3">
          <div className="mb-6 flex flex-wrap justify-center gap-2">
            {selectedPetId && (
              <SummaryChip icon={PawPrint}>Pet: {mockPets.find((p) => p.id === selectedPetId)?.name}</SummaryChip>
            )}
            {tutor?.name && <SummaryChip icon={User}>Tutor: {tutor.name}</SummaryChip>}
            {procedure && <SummaryChip icon={ClipboardList}>Procedimento: {procedure}</SummaryChip>}
            {procedureDate && <SummaryChip icon={CalendarDays}>Data preferida</SummaryChip>}
            {preferredPeriod && <SummaryChip icon={CalendarDays}>Período: {preferredPeriod}</SummaryChip>}
            {selectedClinicId && (
              <SummaryChip icon={Building2}>
                Clínica: {mockClinics.find((c) => c.uid === selectedClinicId)?.name}
              </SummaryChip>
            )}
          </div>

          {submitted ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-white p-4 shadow-[0_8px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5">
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" /> Solicitação enviada e aguardando confirmação.
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedPetId && (
                    <Badge variant="secondary" className="rounded-full px-2 py-0.5 text-xs">
                      Pet: {mockPets.find((p) => p.id === selectedPetId)?.name}
                    </Badge>
                  )}
                  {procedure && (
                    <Badge variant="secondary" className="rounded-full px-2 py-0.5 text-xs">
                      {procedure}
                    </Badge>
                  )}
                  {preferredPeriod && (
                    <Badge variant="secondary" className="rounded-full px-2 py-0.5 text-xs">
                      {preferredPeriod}
                    </Badge>
                  )}
                  {selectedClinicId && (
                    <Badge variant="secondary" className="rounded-full px-2 py-0.5 text-xs">
                      {mockClinics.find((c) => c.uid === selectedClinicId)?.name}
                    </Badge>
                  )}
                </div>
                <div className="mt-4 flex gap-2">
                  <Button className="flex-1" onClick={() => onOpenChange(false)}>
                    Fechar
                  </Button>
                  <Button variant="outline" className="flex-1" onClick={() => setSubmitted(false)}>
                    Novo atendimento
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="py-1">
                <Stepper steps={steps} current={step} onStepChange={setStep} />
              </div>

              {step === 0 && (
                <div className="space-y-3">
                  <h2 className="text-base font-semibold tracking-tight text-gray-900">
                    Qual pet precisa de atendimento?
                  </h2>
                  {mockPets.map((pet) => {
                    const ageYears = pet.birthday ? dayjs().diff(dayjs(pet.birthday), 'year') : null;
                    return (
                      <Card
                        key={pet.id}
                        className={`cursor-pointer rounded-2xl border-0 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5 transition-shadow ${
                          selectedPetId === pet.id ? 'ring-emerald-500' : 'hover:shadow-md'
                        }`}
                        onClick={() => setSelectedPetId(pet.id)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="relative h-14 w-14 overflow-hidden rounded-xl ring-1 ring-black/5">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={
                                  pet.thumbnailURL ??
                                  (pet.species === 'Gato'
                                    ? 'https://cdn2.thecatapi.com/images/bpc.jpg'
                                    : 'https://images.dog.ceo/breeds/labrador/n02099712_3668.jpg')
                                }
                                alt={`Foto de ${pet.name}`}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <div>
                                  <h3 className="font-medium">{pet.name}</h3>
                                  <p className="text-xs text-muted-foreground">
                                    {pet.species} • {pet.breed}
                                  </p>
                                </div>
                                {selectedPetId === pet.id && (
                                  <Badge className="bg-emerald-600 text-white">Selecionado</Badge>
                                )}
                              </div>
                              <div className="mt-2 flex flex-wrap gap-2">
                                {ageYears !== null && (
                                  <Badge variant="secondary" className="rounded-full px-2 py-0.5 text-xs">
                                    {ageYears} {ageYears === 1 ? 'ano' : 'anos'}
                                  </Badge>
                                )}
                                {pet.species && (
                                  <Badge variant="secondary" className="rounded-full px-2 py-0.5 text-xs">
                                    {pet.species}
                                  </Badge>
                                )}
                                {pet.breed && (
                                  <Badge variant="secondary" className="rounded-full px-2 py-0.5 text-xs">
                                    {pet.breed}
                                  </Badge>
                                )}
                              </div>
                              {pet.healthNotes && (
                                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{pet.healthNotes}</p>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                  <div className="flex justify-end gap-2 pt-2">
                    <Button onClick={() => setStep(1)} disabled={!selectedPetId}>
                      Continuar
                    </Button>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-3">
                  <h2 className="text-base font-semibold tracking-tight text-gray-900">Confirme seus dados</h2>
                  <Card className="rounded-2xl border-0 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5">
                    <CardContent className="space-y-3 p-4">
                      <Input label="Nome" value={tutor.name} onChange={(e) => setTutor((t) => ({ ...t, name: e }))} />
                      <Input
                        label="Email"
                        value={tutor.email}
                        onChange={(e) => setTutor((t) => ({ ...t, email: e }))}
                      />
                      <Input
                        label="Telefone"
                        value={tutor.phone ?? ''}
                        onChange={(e) => setTutor((t) => ({ ...t, phone: e }))}
                      />
                    </CardContent>
                  </Card>
                  <div className="flex justify-between pt-2">
                    <Button variant="outline" onClick={() => setStep(0)}>
                      Voltar
                    </Button>
                    <Button onClick={() => setStep(2)}>Continuar</Button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-3">
                  <h2 className="text-base font-semibold tracking-tight text-gray-900">Detalhes do procedimento</h2>
                  <Card className="rounded-2xl border-0 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5">
                    <CardContent className="space-y-3 p-4">
                      <Select
                        label="Tipo"
                        value={procedure}
                        options={procedureTypes.map((p) => ({ value: p, label: p }))}
                        onChange={(v) => {
                          const found = procedureTypes.find((p) => p === v);
                          if (found) setProcedure(found);
                        }}
                      />
                      <DatePicker label="Data preferida" value={procedureDate} onChange={setProcedureDate} />
                      <Select
                        label="Período preferido"
                        value={preferredPeriod ?? ''}
                        options={['Manhã', 'Tarde', 'Noite'].map((p) => ({ value: p, label: p }))}
                        onChange={(v) => {
                          if (v === 'Manhã' || v === 'Tarde' || v === 'Noite') setPreferredPeriod(v);
                        }}
                      />
                      <div>
                        <TextArea
                          label="Observações"
                          value={procedureNotes}
                          onChange={(e) => setProcedureNotes(e)}
                          placeholder="Ex.: restrição de horário, observações de saúde, etc."
                        />
                      </div>
                    </CardContent>
                  </Card>
                  <div className="flex justify-between pt-2">
                    <Button variant="outline" onClick={() => setStep(1)}>
                      Voltar
                    </Button>
                    <Button onClick={() => setStep(3)}>Continuar</Button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-3">
                  <h2 className="text-base font-semibold tracking-tight text-gray-900">Selecione a clínica</h2>
                  {/* Clínica indicada */}
                  {recommendedClinic && (
                    <Card
                      key={`recommended-${recommendedClinic.uid}`}
                      className={`cursor-pointer rounded-2xl border-0 bg-white shadow-[0_10px_30px_rgba(0,0,0,0.08)] ring-2 transition-shadow ${
                        selectedClinicId === recommendedClinic.uid
                          ? 'ring-emerald-500'
                          : 'ring-emerald-200 hover:shadow-md'
                      }`}
                      onClick={() => setSelectedClinicId(recommendedClinic.uid)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="mb-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                              <Stars className="h-3 w-3" /> Clínica indicada
                            </div>
                            <h3 className="font-medium">{recommendedClinic.name}</h3>
                            <p className="text-xs text-muted-foreground">
                              <MapPin className="mr-1 inline h-3 w-3" />
                              {recommendedClinic.address?.neighborhood
                                ? `${recommendedClinic.address?.neighborhood} • `
                                : ''}
                              {recommendedClinic.address?.city ?? ''}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {(recommendedClinic.services ?? []).slice(0, 3).map((s) => (
                                <Badge key={s} variant="secondary" className="rounded-full px-2 py-0.5 text-xs">
                                  {s}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          {selectedClinicId === recommendedClinic.uid && (
                            <Badge className="bg-emerald-600 text-white">Selecionada</Badge>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Outras clínicas */}
                  <div className="pt-1 text-[11px] font-medium text-muted-foreground">Outras clínicas</div>
                  {mockClinics
                    .filter((c) => c.uid !== recommendedClinic?.uid)
                    .map((c) => (
                      <Card
                        key={c.uid}
                        className={`cursor-pointer rounded-2xl border-0 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5 transition-shadow ${
                          selectedClinicId === c.uid ? 'ring-emerald-500' : 'hover:shadow-md'
                        }`}
                        onClick={() => setSelectedClinicId(c.uid)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="font-medium">{c.name}</h3>
                              <p className="text-xs text-muted-foreground">
                                <MapPin className="mr-1 inline h-3 w-3" />
                                {c.address?.neighborhood ? `${c.address?.neighborhood} • ` : ''}
                                {c.address?.city ?? ''}
                              </p>
                              <div className="mt-2 flex flex-wrap gap-2">
                                {c.services?.slice(0, 3).map((s) => (
                                  <Badge key={s} variant="secondary" className="rounded-full px-2 py-0.5 text-xs">
                                    {s}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            {selectedClinicId === c.uid && (
                              <Badge className="bg-emerald-600 text-white">Selecionada</Badge>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  <div className="flex justify-between pt-2">
                    <Button variant="outline" onClick={() => setStep(2)}>
                      Voltar
                    </Button>
                    <Button onClick={submit} disabled={!selectedClinicId}>
                      Enviar solicitação
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
