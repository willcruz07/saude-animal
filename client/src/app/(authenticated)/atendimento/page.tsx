'use client';

import { useState } from 'react';

import { DateRange } from '@/components/DateRangeFilter';
import { Input } from '@/components/Input';
import { PetCards } from '@/components/PetCards';
import { Button } from '@/components/ui/button';

import { mockClinics } from '@/mock/clinics';
import { mockPets } from '@/mock/pets';
import { mockTutor } from '@/mock/tutor';
import { useRequests } from '@/store/useRequests';
import { Search } from 'lucide-react';

import { NewRequestModal } from './components/NewRequestModal';
import { RequestDetailModal } from './components/RequestDetailModal';

export default function AtendimentoPage() {
  const { listByTutor } = useRequests();
  const tutorRequests = listByTutor(mockTutor.id);

  const [newModalOpen, setNewModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [dateRange] = useState<DateRange>({ from: null, to: null });
  const [search, setSearch] = useState('');

  const query = search.toLowerCase().trim();
  const filteredRequests = tutorRequests
    .filter((r) => {
      if (!dateRange.from && !dateRange.to) return true;
      const d = r.date ? new Date(r.date) : null;
      if (!d) return false;
      const afterFrom = dateRange.from ? d.getTime() >= dateRange.from.getTime() : true;
      const beforeTo = dateRange.to ? d.getTime() <= dateRange.to.getTime() : true;
      return afterFrom && beforeTo;
    })
    .filter((r) => {
      if (!query) return true;
      const pet = mockPets.find((p) => p.id === r.petId);
      const clinic = mockClinics.find((c) => c.uid === r.clinicId);
      const haystack = [r.type, pet?.name, clinic?.name, r.notes].filter(Boolean).join(' ').toLowerCase();
      return haystack.includes(query);
    })
    .sort((a, b) => {
      const ad = a.date ? new Date(a.date).getTime() : 0;
      const bd = b.date ? new Date(b.date).getTime() : 0;
      return bd - ad;
    });

  const selectedRequest = selectedRequestId ? (tutorRequests.find((r) => r.id === selectedRequestId) ?? null) : null;

  return (
    <div className="mx-auto max-w-md px-4 pb-24 pt-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-base font-semibold tracking-tight">Atendimentos</h1>
        <Button onClick={() => setNewModalOpen(true)}>Novo atendimento</Button>
      </div>

      <Input
        value={search}
        label=""
        icon={<Search className="ml-4 h-4 w-4 text-gray-400" />}
        onChange={(e) => setSearch(e)}
        placeholder="Buscar procedimentos, pets ou clínicas"
      />

      <div className="mt-4 space-y-3">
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
          onItemClick={(id) => {
            setSelectedRequestId(id);
            setDetailModalOpen(true);
          }}
        />
        {filteredRequests.length === 0 && (
          <div className="rounded-2xl bg-white p-4 text-center text-sm text-muted-foreground shadow-[0_6px_18px_rgba(0,0,0,0.05)] ring-1 ring-black/5">
            Nenhum atendimento no período selecionado.
          </div>
        )}
      </div>

      <NewRequestModal open={newModalOpen} onOpenChange={setNewModalOpen} />

      <RequestDetailModal open={detailModalOpen} onOpenChange={setDetailModalOpen} request={selectedRequest} />
    </div>
  );
}
