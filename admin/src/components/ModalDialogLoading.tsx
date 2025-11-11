import React from 'react';

import { Dialog, DialogContent, DialogFooter, DialogTitle } from '@/components/ui/dialog';

import { CircleX } from 'lucide-react';

import { Button } from './Button';

export function ModalC({ onClose }: { onClose: () => void }) {
  return (
    <Dialog>
      <DialogContent className="flex max-w-96 flex-col">
        <div className="mb-2 flex justify-between">
          <DialogTitle className="text-md text-slate-600">Cadastrar Taxa de entrega</DialogTitle>

          <CircleX onClick={() => onClose()} className="size-5 text-slate-700 hover:cursor-pointer" />
        </div>

        <div className="flex flex-col gap-4 py-2"></div>
        <DialogFooter>
          <Button className="flex-1" label={'Salvar'} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
