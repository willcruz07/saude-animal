'use client';

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

interface DeliveryMethodChartProps {
  deliveryOrders: number;
  pickupOrders: number;
  height?: number;
}

export function DeliveryMethodChart({ 
  deliveryOrders, 
  pickupOrders, 
  height = 200 
}: DeliveryMethodChartProps) {
  const data = [
    {
      name: 'Entrega',
      value: deliveryOrders,
      color: '#3b82f6',
    },
    {
      name: 'Retirada',
      value: pickupOrders,
      color: '#10b981',
    },
  ];

  const total = deliveryOrders + pickupOrders;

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
        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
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
                    <p className="text-sm">
                      {value} pedidos ({percentage}%)
                    </p>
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
