'use client';

import * as React from 'react';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

import { cn } from '@/lib/utils';

import { CalendarIcon } from '@radix-ui/react-icons';
import dayjs from 'dayjs';

import { Label } from './ui/label';

type TContainerClassName = Pick<React.HTMLAttributes<HTMLDivElement>, 'className'>;

interface IProps extends TContainerClassName {
  label: string;
  onError?: string;
  placeholder?: string;
  disabled?: boolean;
  value?: string;
  onChange?(value: string): void;
}

export function SelectDateTimer({ label, disabled, onError, className, onChange, value }: IProps) {
  const [date, setDate] = React.useState<Date>();
  const [isOpen, setIsOpen] = React.useState(false);

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const handleDateSelect = (selectedDate: Date | undefined) => {
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const handleTimeChange = (type: 'hour' | 'minute', value: string) => {
    if (date) {
      const newDate = new Date(date);
      if (type === 'hour') {
        newDate.setHours(parseInt(value));
      } else if (type === 'minute') {
        newDate.setMinutes(parseInt(value));
      }
      setDate(newDate);
      onChange && onChange(newDate as any);
    }
  };

  React.useEffect(() => {
    if (value) {
      setDate(value as any);
    }
  }, [value]);

  const labelOnerror = React.useMemo(() => {
    return onError ? 'text-red-500 dark:text-red-900' : 'text-slate-500';
  }, [onError]);

  return (
    <div className={`flex flex-col gap-2 bg-transparent dark:bg-transparent ${className}`}>
      <Label className={`${labelOnerror}`} aria-disabled={disabled} htmlFor={label}>
        {label}
      </Label>

      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn('w-full justify-start text-left font-normal', !date && 'text-muted-foreground')}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date ? (
              dayjs(date).format('DD/MM/YYYY  HH:mm')
            ) : (
              <span className="text-slate-300">DD/MM/AAAA - hh:mm</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0">
          <div className="sm:flex">
            <Calendar mode="single" selected={date} onSelect={handleDateSelect} initialFocus />
            <div className="flex flex-col divide-y sm:h-[300px] sm:flex-row sm:divide-x sm:divide-y-0">
              <ScrollArea className="w-64 sm:w-auto">
                <div className="flex p-2 sm:flex-col">
                  {hours.reverse().map((hour) => (
                    <Button
                      key={hour}
                      size="icon"
                      variant={date && date.getHours() === hour ? 'default' : 'ghost'}
                      className="aspect-square shrink-0 sm:w-full"
                      onClick={() => handleTimeChange('hour', hour.toString())}
                    >
                      {hour}
                    </Button>
                  ))}
                </div>
                <ScrollBar orientation="horizontal" className="sm:hidden" />
              </ScrollArea>
              <ScrollArea className="w-64 sm:w-auto">
                <div className="flex p-2 sm:flex-col">
                  {Array.from({ length: 12 }, (_, i) => i * 5).map((minute) => (
                    <Button
                      key={minute}
                      size="icon"
                      variant={date && date.getMinutes() === minute ? 'default' : 'ghost'}
                      className="aspect-square shrink-0 sm:w-full"
                      onClick={() => handleTimeChange('minute', minute.toString())}
                    >
                      {minute.toString().padStart(2, '0')}
                    </Button>
                  ))}
                </div>
                <ScrollBar orientation="horizontal" className="sm:hidden" />
              </ScrollArea>
            </div>
          </div>
        </PopoverContent>
      </Popover>
      {onError && <span className="text-xs italic text-red-600 dark:text-red-900">{onError ?? ''}</span>}
    </div>
  );
}
