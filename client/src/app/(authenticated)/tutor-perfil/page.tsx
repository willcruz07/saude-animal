'use client';

import { useState } from 'react';

import { AvatarPicker } from '@/components/AvatarPicker';
import { Input as Input } from '@/components/Input';
import { Select } from '@/components/Select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';

import { generateAvatar } from '@/lib/utils';

import { mockTutor, TTutor } from '@/mock/tutor';
import { Pencil, X } from 'lucide-react';

const cities = ['São Paulo', 'Campinas', 'Curitiba', 'Rio de Janeiro'];

export default function TutorProfilePage() {
  const [tutor, setTutor] = useState<TTutor>(mockTutor);
  const [open, setOpen] = useState(false);
  const [avatarUrl] = useState(() => generateAvatar());

  return (
    <div className="mx-auto max-w-md px-4 pb-24">
      <div className="py-6">
        <div className="flex flex-col items-center text-center">
          <div className="relative">
            <Avatar className="h-20 w-20 shadow-[0_8px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5">
              <AvatarImage src={tutor.photoURL || avatarUrl} alt={tutor.name} />
              <AvatarFallback>{tutor.name?.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
          </div>
          <h1 className="mt-3 text-lg font-semibold">{tutor.name}</h1>
          <p className="text-sm text-muted-foreground">{tutor.email}</p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="rounded-2xl bg-white p-4 shadow-[0_8px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5">
          <div className="grid grid-cols-1 gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Telefone</span>
              <span className="text-sm font-medium">{tutor.phone ?? '—'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Cidade</span>
              <span className="text-sm font-medium">{tutor.address?.city ?? '—'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Bairro</span>
              <span className="text-sm font-medium">{tutor.address?.neighborhood ?? '—'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Rua</span>
              <span className="text-sm font-medium">{tutor.address?.street ?? '—'}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex justify-center">
        <Button className="gap-2" onClick={() => setOpen(true)}>
          <Pencil className="h-4 w-4" /> Editar perfil
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="flex h-screen w-screen flex-col p-0" onInteractOutside={(e) => e.preventDefault()}>
          <div className="flex items-center justify-between border-b bg-white px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-base font-semibold">Editar dados do Tutor</span>
            </div>
            <Button variant="ghost" aria-label="Fechar" onClick={() => setOpen(false)}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="mt-2 flex flex-col gap-2 p-4">
            <div className="flex justify-center">
              <AvatarPicker
                label="Tutor"
                value={tutor.photoURL}
                onChange={(url) => setTutor((t) => ({ ...t, photoURL: url }))}
              />
            </div>
            <Input label="Nome" value={tutor.name} onChange={(e) => setTutor((t) => ({ ...t, name: e }))} />
            <Input label="Email" value={tutor.email} onChange={(e) => setTutor((t) => ({ ...t, email: e }))} />
            <Input label="Telefone" value={tutor.phone ?? ''} onChange={(e) => setTutor((t) => ({ ...t, phone: e }))} />
            <Select
              label="Cidade"
              value={tutor.address?.city ?? ''}
              options={cities.map((city) => ({ label: city, value: city }))}
              onChange={(v) => setTutor((t) => ({ ...t, address: { ...t.address, city: String(v) } }))}
            />
            <Input
              label="Bairro"
              value={tutor.address?.neighborhood ?? ''}
              onChange={(e) => setTutor((t) => ({ ...t, address: { ...t.address, neighborhood: e } }))}
            />
            <Input
              label="Rua"
              value={tutor.address?.street ?? ''}
              onChange={(e) => setTutor((t) => ({ ...t, address: { ...t.address, street: e } }))}
            />
            <Button className="mt-4" onClick={() => setOpen(false)}>
              Salvar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
