'use client';

import { useMemo } from 'react';

import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera, Image as ImageIcon } from 'lucide-react';

type Props = {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  size?: 'md' | 'lg';
};

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = (e) => reject(e);
    reader.readAsDataURL(file);
  });
}

export function AvatarPicker({ value, onChange, label, size = 'lg' }: Props) {
  const dim = useMemo(() => (size === 'lg' ? 'h-24 w-24' : 'h-16 w-16'), [size]);

  async function openPicker(opts: { capture?: boolean }) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    if (opts.capture) input.setAttribute('capture', 'environment');
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const url = await readFileAsDataURL(file);
        onChange(url);
      } catch (e) {
        // noop: manter silencioso
      }
    };
    input.click();
  }

  return (
    <div className="flex flex-col items-center">
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="relative rounded-full ring-1 ring-black/5 shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
            aria-label={label ?? 'Alterar avatar'}
          >
            <Avatar className={`${dim}`}>
              {value ? <AvatarImage src={value} alt={label ?? 'Avatar'} /> : null}
              <AvatarFallback>{label ? label.slice(0, 2).toUpperCase() : 'AV'}</AvatarFallback>
            </Avatar>
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-56 z-[1102]">
          <div className="grid gap-2">
            <Button variant="ghost" className="justify-start gap-2" onClick={() => openPicker({ capture: true })}>
              <Camera className="h-4 w-4" /> Tirar foto
            </Button>
            <Button variant="ghost" className="justify-start gap-2" onClick={() => openPicker({ capture: false })}>
              <ImageIcon className="h-4 w-4" /> Selecionar da galeria
            </Button>
          </div>
        </PopoverContent>
      </Popover>
      <p className="mt-2 text-xs text-muted-foreground">Toque para alterar</p>
    </div>
  );
}