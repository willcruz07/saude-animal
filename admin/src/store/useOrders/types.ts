import { ICustomer } from '@/store/useCustomers/types';
import { UniqueIdentifier } from '@dnd-kit/core';
import { Timestamp } from 'firebase/firestore';

import { IPaymentAndFee } from '../useCompany/types';

export type TActions = {
  addOrder(data: Omit<IOrder, 'id' | 'createdAt' | 'updatedAt' | 'status'>): void;
  addColumn(data: Pick<IColumn, 'title'>): void;

  dragOrder(id: string | null): void;

  removeOrder(id: string): void;
  removeColumn(id: UniqueIdentifier): void;

  setOrder(newOrders: Array<IOrder>): void;
  setColumns(newColumns: Array<IColumn>): void;

  updateColumns(data: IColumn): void;
  updateOrderStatus(orderId: string, status: TOrderStatus): Promise<void>;

  setViewMode(mode: TViewMode): void;
  setDisplayMode(mode: TDisplayMode): void;

  listenerOrders(): () => void;
};

export type TStates = {
  orders: Array<IOrder>;
  columns: Array<IColumn>;
  draggedOrder: string | null;
  viewMode: TViewMode;
  displayMode: TDisplayMode;
  loading: Record<string, boolean>;
  errors: Record<string, string>;
};

export type TOrderStatus =
  | 'PENDING'
  | 'IN_PROGRESS'
  | 'FINISHED'
  | 'CANCELLED'
  | 'WAITING_DELIVERY'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED';

export type TViewMode = 'basic' | 'delivery';

export type TDisplayMode = 'complete' | 'summary';

export type TColumnId = (typeof defaultBasicColumns | typeof defaultDeliveryColumns)[number]['id'];
export type TColumnType = 'Column';

export const defaultBasicColumns = [
  {
    id: 'PENDING' as const,
    title: 'Solicitados',
  },
  {
    id: 'IN_PROGRESS' as const,
    title: 'Em Preparo',
  },
  {
    id: 'FINISHED' as const,
    title: 'Finalizados',
  },
  {
    id: 'CANCELLED' as const,
    title: 'Cancelados',
  },
] satisfies Array<IColumn>;

export const defaultDeliveryColumns = [
  {
    id: 'PENDING' as const,
    title: 'Solicitados',
  },
  {
    id: 'IN_PROGRESS' as const,
    title: 'Em Preparo',
  },
  {
    id: 'FINISHED' as const,
    title: 'Finalizados',
  },
  {
    id: 'WAITING_DELIVERY' as const,
    title: 'Aguardando Motoboy',
  },
  {
    id: 'OUT_FOR_DELIVERY' as const,
    title: 'Rota de Entrega',
  },
  {
    id: 'DELIVERED' as const,
    title: 'Entregue',
  },
  {
    id: 'CANCELLED' as const,
    title: 'Cancelados',
  },
] satisfies Array<IColumn>;

export const defaultOrdersColumns = defaultBasicColumns;

export interface IOrderItem {
  productId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  addOns?: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
  }>;
  observations?: string;
}

export interface IOrderDiscount {
  percent: number;
  couponName: string;
  value: number;
}

export interface IOrder {
  id: string;
  orderNumber: string; // Número sequencial do pedido
  customer: ICustomer;
  items: Array<IOrderItem>;
  subtotal: number;
  deliveryFee?: number;
  discount?: IOrderDiscount;
  total: number;
  status: TOrderStatus;
  paymentMethod?: IPaymentAndFee;
  deliveryMethod: 'pickup' | 'delivery';
  estimatedTime?: number; // tempo estimado em minutos
  observations?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  scheduleOrder: Date | null;
  deliveryInfo?: {
    driverId?: string;
    driverName?: string;
    driverPhone?: string;
    estimatedDeliveryTime?: Timestamp;
    deliveredAt?: Timestamp;
  };
}

export interface IColumn {
  id: UniqueIdentifier;
  title: string;
}

export type TOrder = IOrder;
export type TStatus = TOrderStatus;
