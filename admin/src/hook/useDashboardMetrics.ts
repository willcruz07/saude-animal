import { useMemo } from 'react';
import { IOrder, TOrderStatus } from '@/store/useOrders/types';

interface DashboardMetrics {
  todaySales: number;
  todayOrders: number;
  pendingOrders: number;
  completedOrders: number;
  
  weekSales: number;
  monthSales: number;
  
  pendingRevenue: number;
  
  ordersByStatus: Record<TOrderStatus, number>;
  
  deliveryOrders: number;
  pickupOrders: number;
  
  salesTrend: Array<{ date: string; value: number; orders: number }>;
  averageTicket: number;
}

export function useDashboardMetrics(orders: IOrder[]): DashboardMetrics {
  return useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const getOrderDate = (order: IOrder): Date => {
      if (order.createdAt && typeof order.createdAt.toDate === 'function') {
        return order.createdAt.toDate();
      }
      return new Date(order.createdAt as unknown as string);
    };

    const todayOrders = orders.filter(order => {
      const orderDate = getOrderDate(order);
      return orderDate >= todayStart;
    });

    const weekOrders = orders.filter(order => {
      const orderDate = getOrderDate(order);
      return orderDate >= weekStart;
    });

    const monthOrders = orders.filter(order => {
      const orderDate = getOrderDate(order);
      return orderDate >= monthStart;
    });

    const todaySales = todayOrders.reduce((sum, order) => sum + order.total, 0);
    const weekSales = weekOrders.reduce((sum, order) => sum + order.total, 0);
    const monthSales = monthOrders.reduce((sum, order) => sum + order.total, 0);

    const ordersByStatus: Record<TOrderStatus, number> = {
      PENDING: 0,
      IN_PROGRESS: 0,
      FINISHED: 0,
      CANCELLED: 0,
      WAITING_DELIVERY: 0,
      OUT_FOR_DELIVERY: 0,
      DELIVERED: 0,
    };

    orders.forEach(order => {
      ordersByStatus[order.status]++;
    });

    const pendingRevenue = orders
      .filter(order => !['FINISHED', 'CANCELLED', 'DELIVERED'].includes(order.status))
      .reduce((sum, order) => sum + order.total, 0);

    const deliveryOrders = orders.filter(order => order.deliveryMethod === 'delivery').length;
    const pickupOrders = orders.filter(order => order.deliveryMethod === 'pickup').length;

    const salesTrend: Array<{ date: string; value: number; orders: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
      
      const dayOrders = orders.filter(order => {
        const orderDate = getOrderDate(order);
        return orderDate >= dayStart && orderDate < dayEnd;
      });

      salesTrend.push({
        date: date.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' }),
        value: dayOrders.reduce((sum, order) => sum + order.total, 0),
        orders: dayOrders.length,
      });
    }

    const todayCompletedOrders = todayOrders.filter(order => 
      ['FINISHED', 'DELIVERED'].includes(order.status)
    );
    const averageTicket = todayCompletedOrders.length > 0 
      ? todayCompletedOrders.reduce((sum, order) => sum + order.total, 0) / todayCompletedOrders.length 
      : 0;

    return {
      todaySales,
      todayOrders: todayOrders.length,
      pendingOrders: ordersByStatus.PENDING + ordersByStatus.IN_PROGRESS + ordersByStatus.WAITING_DELIVERY,
      completedOrders: ordersByStatus.FINISHED + ordersByStatus.DELIVERED,
      weekSales,
      monthSales,
      pendingRevenue,
      ordersByStatus,
      deliveryOrders,
      pickupOrders,
      salesTrend,
      averageTicket,
    };
  }, [orders]);
}
