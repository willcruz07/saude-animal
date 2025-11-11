'use client';

import React from 'react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import { formatCurrency } from '@/lib/utils';

import { IChartData } from '@/store/useFinancial/types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface IFinancialChartProps {
  data: IChartData[];
  height?: number;
}

export function FinancialChart({ data, height = 300 }: IFinancialChartProps) {
  const formatTooltipValue = (value: number, name: string) => {
    const labels: Record<string, string> = {
      income: 'Entradas',
      expense: 'Saídas',
      balance: 'Saldo',
    };

    return [formatCurrency(value), labels[name] || name];
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return format(date, 'dd/MM', { locale: ptBR });
    } catch {
      return dateString;
    }
  };

  if (!data || data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Fluxo Financeiro</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center text-muted-foreground" style={{ height }}>
            Nenhum dado disponível para o período selecionado
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Fluxo Financeiro</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={height}>
          <ComposedChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis dataKey="date" tickFormatter={formatDate} tick={{ fontSize: 12, fill: '#6b7280' }} />
            <YAxis tickFormatter={(value) => formatCurrency(value, true)} tick={{ fontSize: 12, fill: '#6b7280' }} />
            <Tooltip
              formatter={formatTooltipValue}
              labelFormatter={(label) => `Data: ${formatDate(label as string)}`}
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '6px',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
              }}
            />
            <Legend />

            {/* Barras para entradas e saídas */}
            <Bar dataKey="income" fill="#10b981" name="Entradas" radius={[2, 2, 0, 0]} />
            <Bar dataKey="expense" fill="#ef4444" name="Saídas" radius={[2, 2, 0, 0]} />

            {/* Linha para o saldo */}
            <Line
              type="monotone"
              dataKey="balance"
              stroke="#3b82f6"
              strokeWidth={3}
              name="Saldo"
              dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
