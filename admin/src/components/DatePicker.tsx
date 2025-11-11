'use client';

import { ForwardedRef, HTMLAttributes, useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

import { cn } from '@/lib/utils';

import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Calendar as CalendarIcon } from 'lucide-react';

type TDivElement = Pick<HTMLAttributes<HTMLDivElement>, 'className'>;

interface IProps extends TDivElement {
  label: string;
  value?: Date | null;
  onChange?(value: Date | null): void;
  disabled?: boolean;
  onError?: string;
  onHelper?: string;
  placeholder?: string;
  inputRef?: ForwardedRef<HTMLButtonElement>;
}

export function DatePicker({
  label,
  onChange,
  value,
  disabled,
  onHelper,
  onError,
  placeholder = 'Selecione uma data',
  className,
  inputRef,
}: IProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const inputOnError = useMemo(() => {
    return onError ? 'border-red-500 dark:border-red-950' : '';
  }, [onError]);

  const labelOnerror = useMemo(() => {
    return onError ? 'text-red-500 dark:text-red-900' : '!text-slate-700';
  }, [onError]);

  const handleDateSelect = (selectedDate: Date | undefined) => {
    onChange?.(selectedDate || null);
    setIsOpen(false);
  };

  const formatDisplayDate = (date: Date | null | undefined) => {
    if (!date) return placeholder;
    return format(date, 'dd/MM/yyyy', { locale: ptBR });
  };

  return (
    <div className={`flex flex-col gap-2 bg-transparent dark:bg-transparent ${className}`}>
      <Label aria-disabled={disabled} className={`${labelOnerror}`} htmlFor={label}>
        {label}
      </Label>

      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            ref={inputRef}
            id={label}
            variant="outline"
            disabled={disabled}
            data-empty={!value}
            className={cn(
              'h-10 w-full justify-start text-left font-normal',
              'data-[empty=true]:text-muted-foreground',
              'hover:bg-transparent focus:bg-transparent',
              'border-input bg-transparent dark:bg-transparent',
              isFocused ? 'border-2 border-slate-500' : '',
              inputOnError,
              !value && 'text-slate-400',
            )}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {formatDisplayDate(value)}
          </Button>
        </PopoverTrigger>

        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={value || undefined}
            onSelect={handleDateSelect}
            locale={ptBR}
            initialFocus
          />
        </PopoverContent>
      </Popover>

      {onError && <span className="text-xs italic text-red-600 dark:text-red-900">{onError ?? ''}</span>}
      {onHelper && <span className="text-xs italic text-slate-400 dark:text-slate-400">{onHelper ?? ''}</span>}
    </div>
  );
}
