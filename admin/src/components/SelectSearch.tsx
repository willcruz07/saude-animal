'use client';

import { HTMLAttributes, useEffect, useMemo, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

import { cn } from '@/lib/utils';

import { Check, ChevronDown, Info } from 'lucide-react';

import { Label } from './ui/label';

export interface IOptionsProp {
  label: string;
  value: string;
}

type TContainerClassName = Pick<HTMLAttributes<HTMLDivElement>, 'className'>;

interface IProps extends TContainerClassName {
  label: string;
  onError?: string;
  placeholder: string;
  disabled?: boolean;
  value?: string;
  placeholderSearch?: string;
  onChange?(value: string): void;
  options: Array<IOptionsProp>;
}

export function SelectSearch({
  label,
  placeholder,
  value,
  onChange,
  onError,
  disabled,
  options,
  className,
  placeholderSearch,
}: IProps) {
  const mainRef = useRef<HTMLButtonElement>(null);
  const popoverContentRef = useRef<HTMLDivElement>(null);

  const [popoverWidth, setPopoverWidth] = useState<number | undefined>();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (mainRef.current) {
      setPopoverWidth(mainRef.current.clientWidth);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mainRef.current]);

  const labelOnerror = useMemo(() => {
    return onError ? 'text-red-500 dark:text-red-900' : 'text-slate-700';
  }, [onError]);

  return (
    <div className={`flex flex-col gap-2 bg-transparent dark:bg-transparent ${className}`}>
      <Label className={`${labelOnerror}`} aria-disabled={disabled} htmlFor={label}>
        {label}
      </Label>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            ref={mainRef}
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={cn(`h-10 justify-between ${!value ? 'font-light text-slate-300' : ''}`)}
          >
            {options?.find((opt) => opt?.value === value)?.label ?? placeholder ?? ''}
            <ChevronDown className="ml-auto h-4 w-4 shrink-0 text-slate-700 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent ref={popoverContentRef} style={{ width: popoverWidth }} className={`p-0`}>
          <Command>
            <CommandInput placeholder={placeholderSearch} />
            <CommandList>
              <CommandEmpty>
                <Info className="mx-auto mb-2 text-slate-400" />
                Vazio!
              </CommandEmpty>
              <CommandGroup>
                {options?.map((opt) => (
                  <CommandItem
                    key={opt.value}
                    onSelect={() => {
                      onChange && onChange(opt.value);
                      setOpen(false);
                    }}
                  >
                    <Check className={cn('mr-2 h-4 w-4', opt.value === value ? 'opacity-100' : 'opacity-0')} />
                    {opt.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
