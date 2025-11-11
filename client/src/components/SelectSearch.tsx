'use client';

import { HTMLAttributes, useEffect, useMemo, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

import { cn } from '@/lib/utils';

import { Check, ChevronDown, Info } from 'lucide-react';

import { Input } from './Input';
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
  onAddNewOption?: (value: string) => void;
  addNewOptionText?: string;
  showAddOption?: boolean;
  addOptionMessage?: string;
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
  onAddNewOption,
  addNewOptionText = 'Não encontrou? Clique aqui',
  showAddOption = false,
  addOptionMessage = 'Pode haver uma taxa de entrega para este bairro',
}: IProps) {
  const mainRef = useRef<HTMLButtonElement>(null);
  const popoverContentRef = useRef<HTMLDivElement>(null);

  const [popoverWidth, setPopoverWidth] = useState<number | undefined>();
  const [open, setOpen] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newOptionValue, setNewOptionValue] = useState('');

  useEffect(() => {
    if (mainRef.current) {
      setPopoverWidth(mainRef.current.clientWidth);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mainRef.current]);

  useEffect(() => {
    if (showAddModal) {
      setOpen(false);
    }
  }, [showAddModal]);

  const labelOnerror = useMemo(() => {
    return onError ? '!text-red-500 dark:text-red-900' : '!text-slate-700';
  }, [onError]);

  const handleAddNewOption = () => {
    if (newOptionValue.trim() && onAddNewOption) {
      onAddNewOption(newOptionValue.trim());
      setNewOptionValue('');
      setShowAddModal(false);
      setOpen(false);
    }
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
            className={cn(`h-10 justify-between rounded-full ${!value ? 'font-light text-slate-300' : ''}`)}
          >
            {options?.find((opt) => opt?.value === value)?.label ?? placeholder ?? ''}
            <ChevronDown className="ml-auto h-4 w-4 shrink-0 text-slate-700 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent ref={popoverContentRef} style={{ width: popoverWidth }} className={`z-[60] p-0`}>
          <Command className="">
            <CommandInput placeholder={placeholderSearch} />
            <CommandList className="max-h-[50vh] overflow-y-auto">
              <CommandEmpty>
                <Info className="mx-auto mb-2 text-slate-400" />
                Nenhum bairro encontrado
                {showAddOption && onAddNewOption && (
                  <div className="mt-2">
                    <Button variant="outline" size="sm" onClick={() => setShowAddModal(true)} className="w-full">
                      {addNewOptionText}
                    </Button>
                  </div>
                )}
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
      {onError && <span className="text-xs italic text-red-600 dark:text-red-900">{onError ?? ''}</span>}

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">Adicionar Novo Bairro</h3>
            <p className="mb-4 text-sm text-gray-600">{addOptionMessage}</p>

            <div className="mb-4">
              <Label htmlFor="new-option" className="text-sm font-medium text-gray-700">
                Nome do bairro
              </Label>
              <Input
                type="text"
                label=""
                value={newOptionValue}
                onChange={setNewOptionValue}
                placeholder="Digite o nome do bairro"
              />
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowAddModal(false);
                  setNewOptionValue('');
                }}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button onClick={handleAddNewOption} disabled={!newOptionValue.trim()} className="flex-1">
                Adicionar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
