'use client';

import { HTMLAttributes, useEffect, useMemo, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

import { cn } from '@/lib/utils';

import { Check, ChevronDown, Info, X } from 'lucide-react';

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
  values?: string[];
  placeholderSearch?: string;
  onChange?(values: string[]): void;
  options: Array<IOptionsProp>;
}

export function MultiSelectSearch({
  label,
  placeholder,
  values = [],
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

  // Garantir que o scroll funcione corretamente quando o popover abrir
  useEffect(() => {
    if (open && popoverContentRef.current) {
      const commandList = popoverContentRef.current.querySelector('[cmdk-list]') as HTMLElement;
      if (commandList) {
        // Força o foco no CommandList para permitir scroll com mouse
        commandList.focus();
      }
    }
  }, [open]);

  const labelOnerror = useMemo(() => {
    return onError ? 'text-red-500 dark:text-red-900' : 'text-slate-700';
  }, [onError]);

  const selectedOptions = useMemo(() => {
    return options.filter((option) => values.includes(option.value));
  }, [options, values]);

  const maxVisibleItems = 2; // Máximo de itens visíveis antes de mostrar contador
  const visibleItems = useMemo(() => {
    return selectedOptions.slice(0, maxVisibleItems);
  }, [selectedOptions, maxVisibleItems]);

  const remainingCount = useMemo(() => {
    return Math.max(0, selectedOptions.length - maxVisibleItems);
  }, [selectedOptions.length, maxVisibleItems]);

  const handleToggleOption = (optionValue: string) => {
    const newValues = values.includes(optionValue)
      ? values.filter((value) => value !== optionValue)
      : [...values, optionValue];

    onChange?.(newValues);
  };

  const handleRemoveOption = (optionValue: string) => {
    const newValues = values.filter((value) => value !== optionValue);
    onChange?.(newValues);
  };

  const handleScroll = (e: React.WheelEvent) => {
    e.stopPropagation();
    const target = e.currentTarget as HTMLElement;
    target.scrollTop += e.deltaY;
  };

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
            className={cn(`h-10 justify-between ${!values.length ? 'font-light text-slate-300' : ''}`)}
          >
            <div className="flex flex-1 items-center gap-1 overflow-hidden">
              {values.length === 0 ? (
                <span className="text-slate-300">{placeholder}</span>
              ) : (
                <>
                  {visibleItems.map((option) => (
                    <div
                      key={option.value}
                      className="flex flex-shrink-0 items-center gap-1 rounded bg-blue-100 px-2 py-1 text-xs text-blue-800"
                    >
                      <span className="max-w-16 truncate">{option.label}</span>
                      <X
                        className="h-3 w-3 flex-shrink-0 cursor-pointer hover:text-blue-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveOption(option.value);
                        }}
                      />
                    </div>
                  ))}
                  {remainingCount > 0 && (
                    <div className="flex flex-shrink-0 items-center rounded bg-blue-200 px-2 py-1 text-xs text-blue-800">
                      <span>+{remainingCount}</span>
                    </div>
                  )}
                </>
              )}
            </div>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 text-slate-700 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent ref={popoverContentRef} style={{ width: popoverWidth }} className={`p-0`}>
          <Command>
            <CommandInput placeholder={placeholderSearch} />
            <CommandList className="max-h-[200px]" onWheel={handleScroll}>
              <CommandEmpty>
                <Info className="mx-auto mb-2 text-slate-400" />
                Vazio!
              </CommandEmpty>
              <CommandGroup>
                {options?.map((opt) => (
                  <CommandItem
                    key={opt.value}
                    onSelect={() => handleToggleOption(opt.value)}
                    className="cursor-pointer"
                  >
                    <Check className={cn('mr-2 h-4 w-4', values.includes(opt.value) ? 'opacity-100' : 'opacity-0')} />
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
