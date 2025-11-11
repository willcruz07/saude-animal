'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, Legend } from 'recharts';

type AppointmentStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';

interface AppointmentStatusChartProps {
  data: Record<AppointmentStatus, number>;
  height?: number;
}

const statusConfig: Record<AppointmentStatus, { label: string; color: string }> = {
  SCHEDULED: { label: 'Agendado', color: '#f59e0b' },
  IN_PROGRESS: { label: 'Em Atendimento', color: '#3b82f6' },
  COMPLETED: { label: 'Concluído', color: '#10b981' },
  CANCELLED: { label: 'Cancelado', color: '#ef4444' },
  NO_SHOW: { label: 'Não Compareceu', color: '#8b5cf6' },
};

export function AppointmentStatusChart({ data, height = 300 }: AppointmentStatusChartProps) {
  const chartData = Object.entries(data)
    .filter(([, value]) => value > 0)
    .map(([status, value]) => ({
      name: statusConfig[status as AppointmentStatus].label,
      value,
      color: statusConfig[status as AppointmentStatus].color,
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
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={2}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const d = payload[0];
                const percentage = ((d.value as number / total) * 100).toFixed(1);
                return (
                  <div className="bg-white p-3 border rounded-lg shadow-lg">
                    <p className="font-medium">{d.name}</p>
                    <p className="text-sm">{d.value} atendimentos ({percentage}%)</p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}