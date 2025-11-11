import { formatFirebaseDateToDate } from '@/lib/utils';

import { IOrder } from '@/store/useOrders/types';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { cva } from 'class-variance-authority';
import dayjs from 'dayjs';
import { GripVertical, Clock, MapPin, Phone, User, Package, DollarSign, Printer } from 'lucide-react';

import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader } from '../ui/card';
import { Separator } from '../ui/separator';

type TOrderType = 'Order';

interface IProps {
  order: IOrder;
  isOverlay?: boolean;
  onPrint?: (order: IOrder) => void;
}

export interface IOrderDragData {
  type: TOrderType;
  order: IOrder;
}

export function OrderCard({ order, isOverlay, onPrint }: IProps) {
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

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatTime = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (order?.scheduleOrder) console.log(order, 'PEDIDO');
  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={`w-full ${variants({
        dragging: isOverlay ? 'overlay' : isDragging ? 'over' : undefined,
      })} ${isOverlay ? 'w-80' : ''}`}
    >
      <CardHeader className="pb-3">
        <Button
          className="flex h-auto cursor-grab justify-between p-1 text-secondary-foreground/50"
          variant={'ghost'}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" />
          <span className="text-center">Mover pedido</span>
          <GripVertical className="h-4 w-4" />
        </Button>
        <div className="flex w-full flex-col gap-2">
          <div className="flex items-center gap-2">
            <div className="flex w-full flex-col justify-between">
              <h3 className="text-lg font-semibold">{order.orderNumber}</h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-3 w-3" />
                {formatTime(order.createdAt)}
              </div>
            </div>

            <Button variant="outline" size="sm" className="h-10 w-14 p-0">
              <Printer onClick={() => onPrint?.(order)} className="h-4 w-4" />
            </Button>
          </div>

          {order?.scheduleOrder && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="font-bold text-green-900">Agendado para</span>
              <span className="font-bold text-green-900">
                {dayjs(formatFirebaseDateToDate(order.scheduleOrder)).format('DD/MM - HH:mm')}hs
              </span>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <User className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{order.customer.name}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Phone className="h-4 w-4" />
            <span>{order.customer.phone}</span>
          </div>
          {order.deliveryMethod === 'delivery' && (
            <div className="flex items-start gap-2 text-sm text-muted-foreground">
              <MapPin className="mt-0.5 h-4 w-4" />
              <div>
                <div>{order.customer.address.street}</div>
                <div>
                  {order.customer.address.neighborhood}, {order.customer.address.city}
                </div>
              </div>
            </div>
          )}
        </div>

        <Separator />

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Package className="h-4 w-4" />
            Itens ({order.items.length})
          </div>
          <div className="space-y-1">
            {order.items.map((item, index) => (
              <div key={index} className="mb-2 flex flex-col gap-1 text-sm">
                <div className="flex justify-between gap-2">
                  <span className="flex-1">
                    {item.quantity}x {item.product.name}
                  </span>
                  <span className="font-medium">{formatCurrency(item.totalPrice)}</span>
                </div>
                <div className="flex flex-col text-xs">
                  {item?.addOns &&
                    item?.addOns?.length > 0 &&
                    item?.addOns?.map((addOn, index) => (
                      <span key={index} className="text-muted-foreground">
                        {addOn.name}
                      </span>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <Separator />

        <div className="space-y-2">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-1 text-sm">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <span>Total:</span>
            </div>
            <span className="text-lg font-bold">{formatCurrency(order.total)}</span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span>Entrega:</span>
            <Badge variant="secondary">{order.deliveryMethod === 'delivery' ? 'Delivery' : 'Retirada'}</Badge>
          </div>

          {order.paymentMethod && (
            <div className="flex flex-col gap-1 text-sm">
              <span>Pagamento:</span>
              <span className="text-muted-foreground">{order.paymentMethod?.name}</span>
            </div>
          )}

          {order.estimatedTime && (
            <div className="flex items-center justify-between text-sm">
              <span>Tempo estimado:</span>
              <Badge variant="secondary">{order.estimatedTime} min</Badge>
            </div>
          )}
        </div>

        {order.observations && (
          <>
            <Separator />
            <div className="text-sm">
              <span className="font-medium">Observações:</span>
              <p className="mt-1 text-muted-foreground">{order.observations}</p>
            </div>
          </>
        )}

        {order.deliveryInfo && (
          <>
            <Separator />
            <div className="space-y-1 text-sm">
              <span className="font-medium">Entregador:</span>
              <p className="text-muted-foreground">{order.deliveryInfo.driverName}</p>
              {order.deliveryInfo.driverPhone && (
                <p className="text-muted-foreground">{order.deliveryInfo.driverPhone}</p>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
