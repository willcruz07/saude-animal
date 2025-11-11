import { TColumnId, IOrder, TDisplayMode } from '@/store/useOrders/types';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext } from '@dnd-kit/sortable';

import { OrderCard } from './OrderCard';
import { OrderCardSummary } from './OrderCardSummary';

interface IProps {
  columnId: TColumnId;
  orders: IOrder[];
  displayMode: TDisplayMode;
  onPrint?: (order: IOrder) => void;
}

export function DropZone({ columnId, orders, displayMode, onPrint }: IProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: columnId,
    data: {
      type: 'Column',
      columnId,
    },
  });

  const getHoverColor = (columnId: TColumnId) => {
    switch (columnId) {
      case 'PENDING':
        return 'bg-amber-100';
      case 'IN_PROGRESS':
        return 'bg-blue-100';
      case 'FINISHED':
        return 'bg-green-100';
      case 'CANCELLED':
        return 'bg-red-100';
      case 'WAITING_DELIVERY':
        return 'bg-orange-100';
      case 'OUT_FOR_DELIVERY':
        return 'bg-purple-100';
      case 'DELIVERED':
        return 'bg-emerald-100';
      default:
        return 'bg-gray-100';
    }
  };

  const getTextColor = (columnId: TColumnId) => {
    switch (columnId) {
      case 'PENDING':
        return 'text-amber-600';
      case 'IN_PROGRESS':
        return 'text-blue-600';
      case 'FINISHED':
        return 'text-green-600';
      case 'CANCELLED':
        return 'text-red-600';
      case 'WAITING_DELIVERY':
        return 'text-orange-600';
      case 'OUT_FOR_DELIVERY':
        return 'text-purple-600';
      case 'DELIVERED':
        return 'text-emerald-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div
      ref={setNodeRef}
      className={`flex-1 space-y-4 overflow-y-auto p-4 transition-colors ${isOver ? getHoverColor(columnId) : ''}`}
      style={{
        minHeight: '200px',
      }}
    >
      <SortableContext items={orders.map((order) => order.id)}>
        {orders.map((order) =>
          displayMode === 'summary' ? (
            <OrderCardSummary key={order.id} order={order} />
          ) : (
            <OrderCard key={order.id} order={order} onPrint={onPrint} />
          ),
        )}
      </SortableContext>

      {orders.length === 0 && (
        <div className={`py-8 text-center transition-colors ${isOver ? getTextColor(columnId) : 'text-gray-400'}`}>
          <div className="text-sm">{isOver ? 'Solte aqui' : 'Nenhum pedido'}</div>
          <div className="mt-1 text-xs">{isOver ? '' : 'Arraste pedidos aqui'}</div>
        </div>
      )}
    </div>
  );
}
