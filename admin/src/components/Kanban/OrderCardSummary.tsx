import { IOrder } from '@/store/useOrders/types';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { cva } from 'class-variance-authority';
import { GripVertical, Clock, Package } from 'lucide-react';

import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader } from '../ui/card';
import { Separator } from '../ui/separator';

type TOrderType = 'Order';

interface IProps {
  order: IOrder;
  isOverlay?: boolean;
}

export interface IOrderDragData {
  type: TOrderType;
  order: IOrder;
}

const statusColors = {
  PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  IN_PROGRESS: 'bg-blue-100 text-blue-800 border-blue-300',
  FINISHED: 'bg-green-100 text-green-800 border-green-300',
  CANCELLED: 'bg-red-100 text-red-800 border-red-300',
  WAITING_DELIVERY: 'bg-orange-100 text-orange-800 border-orange-300',
  OUT_FOR_DELIVERY: 'bg-purple-100 text-purple-800 border-purple-300',
  DELIVERED: 'bg-emerald-100 text-emerald-800 border-emerald-300',
};

const statusLabels = {
  PENDING: 'Pendente',
  IN_PROGRESS: 'Em Preparo',
  FINISHED: 'Finalizado',
  CANCELLED: 'Cancelado',
  WAITING_DELIVERY: 'Aguardando Entrega',
  OUT_FOR_DELIVERY: 'Em Rota',
  DELIVERED: 'Entregue',
};

export function OrderCardSummary({ order, isOverlay }: IProps) {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: order.id,
    data: {
      type: 'Order',
      order,
    } satisfies IOrderDragData,
    attributes: {
      roleDescription: 'Order',
    },
  });

  const style = {
    transition,
    transform: CSS.Translate.toString(transform),
  };

  const variants = cva('', {
    variants: {
      dragging: {
        over: 'ring-2 opacity-30',
        overlay: 'ring-2 ring-primary',
      },
    },
  });

  const formatTime = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={`w-full ${variants({
        dragging: isOverlay ? 'overlay' : isDragging ? 'over' : undefined,
      })} ${isOverlay ? 'w-80' : ''}`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              className="h-auto cursor-grab p-1 text-secondary-foreground/50"
              variant={'ghost'}
              {...attributes}
              {...listeners}
            >
              <span className="sr-only">Mover pedido</span>
              <GripVertical className="h-4 w-4" />
            </Button>
            <div>
              <h3 className="text-lg font-semibold">{order.orderNumber}</h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-3 w-3" />
                {formatTime(order.createdAt)}
              </div>
            </div>
          </div>

          <Badge variant="outline" className={statusColors[order.status]}>
            {statusLabels[order.status]}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Itens do Pedido - Foco principal */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Package className="h-4 w-4" />
            Itens ({order.items.length})
          </div>
          <div className="space-y-2">
            {order.items.map((item, index) => (
              <div key={index} className="rounded bg-gray-50 p-3">
                <div className="text-base font-medium">
                  {item.quantity}x {item.product.name}
                </div>

                {/* Adicionais se houver */}
                {item.addOns && item.addOns.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {item.addOns.map((addon, addonIndex) => (
                      <div key={addonIndex} className="ml-4 text-sm text-gray-600">
                        + {addon.quantity}x {addon.name}
                      </div>
                    ))}
                  </div>
                )}

                {/* Observações do item */}
                {item.observations && (
                  <div className="mt-2 text-sm font-medium text-orange-600">Obs: {item.observations}</div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Informações essenciais para produção */}
        <div className="space-y-2">
          {/* Tipo de entrega */}
          <div className="flex items-center justify-between text-sm">
            <span>Entrega:</span>
            <Badge variant="secondary">{order.deliveryMethod === 'delivery' ? 'Delivery' : 'Retirada'}</Badge>
          </div>

          {/* Tempo estimado */}
          {order.estimatedTime && (
            <div className="flex items-center justify-between text-sm">
              <span>Tempo estimado:</span>
              <span className="font-medium text-blue-600">{order.estimatedTime} min</span>
            </div>
          )}
        </div>

        {/* Observações gerais do pedido */}
        {order.observations && (
          <>
            <Separator />
            <div className="text-sm">
              <span className="font-medium">Observações:</span>
              <p className="mt-1 border-l-4 border-yellow-400 bg-yellow-50 p-2 text-yellow-800">{order.observations}</p>
            </div>
          </>
        )}

        {/* Informações de entrega (se aplicável) */}
        {order.deliveryInfo && (
          <>
            <Separator />
            <div className="space-y-1 text-sm">
              <span className="font-medium">Entregador:</span>
              <p className="text-muted-foreground">{order.deliveryInfo.driverName}</p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
