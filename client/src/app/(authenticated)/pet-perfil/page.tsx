'use client';

import { useMemo, useState } from 'react';

import { AvatarPicker } from '@/components/AvatarPicker';
import { DatePicker } from '@/components/DatePicker';
import { Input as Input } from '@/components/Input';
import { PetCard } from '@/components/PetCard';
import { Select } from '@/components/Select';
import { TextArea } from '@/components/TextArea';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';

import { mockPets, TPet } from '@/mock/pets';
import { Pencil, Plus, Trash2, X } from 'lucide-react';

const speciesOptions = [
  { label: 'Cão', value: 'Cão' },
  { label: 'Gato', value: 'Gato' },
  { label: 'Outro', value: 'Outro' },
];

export default function PetProfilePage() {
  const [pets, setPets] = useState<TPet[]>(mockPets);
  const [open, setOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [form, setForm] = useState<TPet>({
    id: '',
    name: '',
    species: 'Cão',
    breed: '',
    birthday: '',
    healthNotes: '',
    thumbnailURL: '',
  });

  const sortedPets = useMemo(() => pets.slice().sort((a, b) => a.name.localeCompare(b.name)), [pets]);

  function openCreate() {
    setEditingIndex(null);
    setForm({ id: '', name: '', species: 'Cão', breed: '', birthday: '', healthNotes: '', thumbnailURL: '' });
    setOpen(true);
  }

  function openEdit(idx: number) {
    setEditingIndex(idx);
    setForm(pets[idx]);
    setOpen(true);
  }

  function savePet() {
    if (!form.name.trim()) return;
    if (editingIndex === null) {
      const newPet: TPet = { ...form, id: crypto.randomUUID() };
      setPets((p) => [newPet, ...p]);
    } else {
      setPets((p) => p.map((item, i) => (i === editingIndex ? { ...form } : item)));
    }
    setOpen(false);
  }

  function removePet(idx: number) {
    setPets((p) => p.filter((_, i) => i !== idx));
  }

  return (
    <div className="mx-auto max-w-md px-4 pb-24">
      <div className="flex items-center justify-between py-4">
        <h1 className="text-lg font-semibold">Meus Pets</h1>
        <Button onClick={openCreate} className="gap-2" size="sm">
          <Plus className="h-4 w-4" /> Adicionar
        </Button>
      </div>

      <div className="space-y-3">
        {sortedPets.map((pet, idx) => (
          <PetCard
            key={pet.id}
            pet={pet}
            actions={
              <>
                <Button variant="outline" size="icon" onClick={() => openEdit(idx)} aria-label="Editar">
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="destructive" size="icon" onClick={() => removePet(idx)} aria-label="Excluir">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            }
          />
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="flex h-screen w-screen flex-col p-0" onInteractOutside={(e) => e.preventDefault()}>
          <div className="flex items-center justify-between border-b bg-white px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-base font-semibold">PET</span>
            </div>
            <Button variant="ghost" aria-label="Fechar" onClick={() => setOpen(false)}>
              <X className="h-5 w-5" />
            </Button>
          </div>
          <div className="mt-2 flex flex-col gap-2 p-4">
            <div className="flex justify-center">
              <AvatarPicker
                label="Pet"
                value={form.thumbnailURL ?? ''}
                onChange={(url) => setForm((f) => ({ ...f, thumbnailURL: url }))}
              />
            </div>
            <Input
              label="Nome"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e }))}
              placeholder="Ex.: Thor"
            />
            <Select
              label="Espécie"
              value={form.species}
              onChange={(v) => setForm((f) => ({ ...f, species: String(v) as TPet['species'] }))}
              options={speciesOptions}
            />
            <Input
              label="Raça"
              value={form.breed}
              onChange={(e) => setForm((f) => ({ ...f, breed: e }))}
              placeholder="Ex.: SRD"
            />

            <DatePicker
              label="Data de nascimento"
              value={form.birthday ? new Date(form.birthday) : null}
              onChange={(d) => setForm((f) => ({ ...f, birthday: d ? (d as Date).toISOString().slice(0, 10) : '' }))}
            />

            <Input
              label="Foto (URL)"
              value={form.thumbnailURL ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, thumbnailURL: e }))}
              placeholder="https://..."
            />

            <TextArea
              label="Observações de saúde"
              value={form.healthNotes ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, healthNotes: e }))}
              placeholder="Alergias, medicações, restrições..."
              className="min-h-[80px]"
            />
            <Button className="mt-4" onClick={savePet}>
              Salvar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
