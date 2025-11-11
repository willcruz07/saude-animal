'use client';

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

type ServiceType = 'CONSULTATION' | 'VACCINATION' | 'GROOMING' | 'SURGERY' | 'EXAM';

interface ServiceTypeChartProps {
  data: Record<ServiceType, number>;
  height?: number;
}

const typeLabels: Record<ServiceType, string> = {
  CONSULTATION: 'Consulta',
  VACCINATION: 'Vacinação',
  GROOMING: 'Banho/Tosa',
  SURGERY: 'Cirurgia',
  EXAM: 'Exame',
};

const typeColors: Record<ServiceType, string> = {
  CONSULTATION: '#3b82f6',
  VACCINATION: '#10b981',
  GROOMING: '#f59e0b',
  SURGERY: '#ef4444',
  EXAM: '#8b5cf6',
};

export function ServiceTypeChart({ data, height = 200 }: ServiceTypeChartProps) {
  const chartData = Object.entries(data).map(([key, value]) => ({
    name: typeLabels[key as ServiceType],
    value,
    color: typeColors[key as ServiceType],
  }));

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  if (total === 0) {
    return (
      <div 
        className="flex items-center justify-center text-muted-foreground"
        style={{ height }}
      >
        Nenhum atendimento encontrado
      </div>
    );
  }

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <XAxis 
            dataKey="name" 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#6b7280' }}
          />
          <YAxis 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#6b7280' }}
          />
          <Tooltip
            content={({ active, payload, label }) => {
              if (active && payload && payload.length) {
                const value = payload[0].value as number;
                const percentage = ((value / total) * 100).toFixed(1);
                return (
                  <div className="bg-white p-3 border rounded-lg shadow-lg">
                    <p className="font-medium">{label}</p>
                    <p className="text-sm">{value} atendimentos ({percentage}%)</p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Bar 
            dataKey="value" 
            radius={[4, 4, 0, 0]}
            fill="#3b82f6"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}