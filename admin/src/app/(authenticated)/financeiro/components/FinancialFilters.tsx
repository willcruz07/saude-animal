'use client';

import React from 'react';

import { DatePicker } from '@/components/DatePicker';
import { Select } from '@/components/Select';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

import { useFinancial } from '@/store/useFinancial';
import { TTransactionType, TTransactionCategory } from '@/store/useFinancial/types';
import { Filter, X } from 'lucide-react';

export function FinancialFilters() {
  const { filter, setFilter, clearFilter, getTransactions, getSummary, getChartData } = useFinancial();

  const handleDateChange = (field: 'startDate' | 'endDate', value: Date | null) => {
    setFilter({ [field]: value });
  };

  const handleTypeChange = (value: string) => {
    setFilter({ type: value as TTransactionType | 'ALL' });
  };

  const handleCategoryChange = (value: string) => {
    setFilter({ category: value as TTransactionCategory | 'ALL' });
  };

  const handleApplyFilter = async () => {
    await getTransactions(filter);
    await getSummary(filter);
    await getChartData(filter);
  };

  const handleClearFilter = async () => {
    clearFilter();
    await getTransactions();
    await getSummary();
    await getChartData();
  };

  const typeOptions = [
    { value: 'ALL', label: 'Todos os tipos' },
    { value: 'INCOME', label: 'Entradas' },
    { value: 'EXPENSE', label: 'Saídas' },
  ];

  const categoryOptions = [
    { value: 'ALL', label: 'Todas as categorias' },
    { value: 'ORDER', label: 'Pedidos' },
    { value: 'MANUAL', label: 'Manual' },
    { value: 'EXPENSE', label: 'Gastos' },
    { value: 'OTHER', label: 'Outros' },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Filter className="h-5 w-5" />
          Filtros
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-2 lg:grid-cols-5">
          <DatePicker
            label="Data Inicial"
            value={filter.startDate}
            onChange={(value) => handleDateChange('startDate', value)}
            placeholder="Selecione a data inicial"
          />

          <DatePicker
            label="Data Final"
            value={filter.endDate}
            onChange={(value) => handleDateChange('endDate', value)}
            placeholder="Selecione a data final"
          />

          <div className="space-y-2">
            <Select label="Tipo" value={filter.type || 'ALL'} onChange={handleTypeChange} options={typeOptions} />
          </div>

          <div className="space-y-2">
            <Select
              label="Categoria"
              value={filter.category || 'ALL'}
              onChange={handleCategoryChange}
              options={categoryOptions}
            />
          </div>

          <div className="space-y-2">
            <Label>&nbsp;</Label>
            <div className="flex gap-2">
              <Button onClick={handleApplyFilter} className="flex-1">
                Aplicar
              </Button>
              <Button variant="outline" onClick={handleClearFilter} className="px-3">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
