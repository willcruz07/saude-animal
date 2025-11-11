import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';

import { Calendar, X } from 'lucide-react';

export interface DateRange {
  from: Date | null;
  to: Date | null;
}

interface IProps {
  dateRange: DateRange;
  onDateRangeChange: (range: DateRange) => void;
  className?: string;
}

export function DateRangeFilter({ dateRange, onDateRangeChange, className }: IProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [tempRange, setTempRange] = useState<DateRange>(dateRange);

  const formatDate = (date: Date | null) => {
    if (!date) return '';
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatDateTime = (date: Date | null) => {
    if (!date) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const parseDateTime = (dateTimeString: string): Date | null => {
    if (!dateTimeString) return null;
    const date = new Date(dateTimeString);
    return isNaN(date.getTime()) ? null : date;
  };

  const handleFromDateChange = (value: string) => {
    const date = parseDateTime(value);
    setTempRange((prev) => ({ ...prev, from: date }));
  };

  const handleToDateChange = (value: string) => {
    const date = parseDateTime(value);
    setTempRange((prev) => ({ ...prev, to: date }));
  };

  const handleApply = () => {
    onDateRangeChange(tempRange);
    setIsOpen(false);
  };

  const handleClear = () => {
    const clearedRange = { from: null, to: null };
    setTempRange(clearedRange);
    onDateRangeChange(clearedRange);
    setIsOpen(false);
  };

  const handleCancel = () => {
    setTempRange(dateRange);
    setIsOpen(false);
  };

  const getDisplayText = () => {
    if (!dateRange.from && !dateRange.to) {
      return 'Todas as datas';
    }

    if (dateRange.from && dateRange.to) {
      return `${formatDate(dateRange.from)} - ${formatDate(dateRange.to)}`;
    }

    if (dateRange.from) {
      return `A partir de ${formatDate(dateRange.from)}`;
    }

    if (dateRange.to) {
      return `Até ${formatDate(dateRange.to)}`;
    }

    return 'Todas as datas';
  };

  const hasActiveFilter = dateRange.from || dateRange.to;

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={hasActiveFilter ? 'default' : 'outline'}
          className={`justify-start text-left font-normal ${className}`}
        >
          <Calendar className="mr-2 h-4 w-4" />
          {getDisplayText()}
          {hasActiveFilter && (
            <X
              className="ml-2 h-3 w-3 rounded-full p-0.5 hover:bg-gray-200"
              onClick={(e) => {
                e.stopPropagation();
                handleClear();
              }}
            />
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-80 p-4" align="start">
        <div className="space-y-4">
          <div>
            <h4 className="mb-3 text-sm font-medium">Filtrar por período</h4>
            <div className="space-y-3">
              <div>
                <Label htmlFor="from-date" className="text-xs text-gray-600">
                  Data e hora inicial
                </Label>
                <Input
                  id="from-date"
                  type="datetime-local"
                  value={formatDateTime(tempRange.from)}
                  onChange={(e) => handleFromDateChange(e.target.value)}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="to-date" className="text-xs text-gray-600">
                  Data e hora final
                </Label>
                <Input
                  id="to-date"
                  type="datetime-local"
                  value={formatDateTime(tempRange.to)}
                  onChange={(e) => handleToDateChange(e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>
          </div>

          <Separator />

          <div className="flex justify-between gap-2">
            <Button variant="ghost" size="sm" onClick={handleClear} className="text-gray-600">
              Limpar
            </Button>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleCancel}>
                Cancelar
              </Button>
              <Button size="sm" onClick={handleApply}>
                Aplicar
              </Button>
            </div>
          </div>

          <div>
            <Separator className="mb-3" />
            <Label className="mb-2 block text-xs text-gray-600">Filtros rápidos</Label>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="justify-start text-xs"
                onClick={() => {
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  const endOfDay = new Date(today);
                  endOfDay.setHours(23, 59, 59, 999);
                  setTempRange({ from: today, to: endOfDay });
                }}
              >
                Hoje
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="justify-start text-xs"
                onClick={() => {
                  const yesterday = new Date();
                  yesterday.setDate(yesterday.getDate() - 1);
                  yesterday.setHours(0, 0, 0, 0);
                  const endOfYesterday = new Date(yesterday);
                  endOfYesterday.setHours(23, 59, 59, 999);
                  setTempRange({ from: yesterday, to: endOfYesterday });
                }}
              >
                Ontem
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="justify-start text-xs"
                onClick={() => {
                  const today = new Date();
                  const weekStart = new Date(today);
                  weekStart.setDate(today.getDate() - today.getDay());
                  weekStart.setHours(0, 0, 0, 0);
                  setTempRange({ from: weekStart, to: new Date() });
                }}
              >
                Esta semana
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="justify-start text-xs"
                onClick={() => {
                  const today = new Date();
                  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
                  monthStart.setHours(0, 0, 0, 0);
                  setTempRange({ from: monthStart, to: new Date() });
                }}
              >
                Este mês
              </Button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
