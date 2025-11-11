'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { TOrderStatus } from '@/store/useOrders/types';

interface OrderStatusChartProps {
  data: Record<TOrderStatus, number>;
  height?: number;
}

const statusConfig = {
  PENDING: { label: 'Pendente', color: '#f59e0b' },
  IN_PROGRESS: { label: 'Em Preparo', color: '#3b82f6' },
  FINISHED: { label: 'Finalizado', color: '#10b981' },
  CANCELLED: { label: 'Cancelado', color: '#ef4444' },
  WAITING_DELIVERY: { label: 'Aguardando Entrega', color: '#f97316' },
  OUT_FOR_DELIVERY: { label: 'Em Rota', color: '#8b5cf6' },
  DELIVERED: { label: 'Entregue', color: '#059669' },
};

export function OrderStatusChart({ data, height = 300 }: OrderStatusChartProps) {
  const chartData = Object.entries(data)
    .filter(([, value]) => value > 0)
    .map(([status, value]) => ({
      name: statusConfig[status as TOrderStatus].label,
      value,
      color: statusConfig[status as TOrderStatus].color,
    }));

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  if (total === 0) {
    return (
      <div 
        className="flex items-center justify-center text-muted-foreground"
        style={{ height }}
      >
        Nenhum pedido encontrado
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
                const data = payload[0];
                const percentage = ((data.value as number / total) * 100).toFixed(1);
                return (
                  <div className="bg-white p-3 border rounded-lg shadow-lg">
                    <p className="font-medium">{data.name}</p>
                    <p className="text-sm">
                      {data.value} pedidos ({percentage}%)
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Legend
            verticalAlign="bottom"
            height={36}
            formatter={(value, entry) => (
              <span style={{ color: entry.color, fontSize: '12px' }}>
                {value}
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
