import { useMemo } from 'react';

import { IColumn, TColumnType, TOrder } from '@/store/useOrders/types';
import { SortableContext, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { cva } from 'class-variance-authority';
import { GripVertical } from 'lucide-react';

import { Button } from '../ui/button';
import { Card, CardContent, CardHeader } from '../ui/card';
import { ColumnActions } from './ColumnAction';
import { OrderCard } from './OrderCard';

export interface IColumnDragData {
  type: TColumnType;
  column: IColumn;
}

interface IProps {
  column: IColumn;
  orders: Array<TOrder>;
  isOverlay?: boolean;
}

export function BoardColumns({ column, orders, isOverlay }: IProps) {
  const ordersIds = useMemo(() => {
    return orders.map((order) => order.id);
  }, [orders]);

  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: column.id,
    data: {
      type: 'Column',
      column,
    } satisfies IColumnDragData,
    attributes: {
      roleDescription: `Column: ${column.title}`,
    },
  });

  const style = {
    transition,
    transform: CSS.Translate.toString(transform),
  };

  const variants = cva(
    'h-[70vh] max-h-[70vh] w-[350px] max-w-full bg-secondary flex flex-col flex-shrink-0 snap-center',
    {
      variants: {
        dragging: {
          default: 'border-2 border-transparent',
          over: 'ring-2 opacity-30',
          overlay: 'ring-2 ring-primary',
        },
      },
    },
  );

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={variants({
        dragging: isOverlay ? 'overlay' : isDragging ? 'over' : undefined,
      })}
    >
      <CardHeader className="space-between flex flex-row items-center border-b-2 p-4 text-left font-semibold">
        <Button
          variant={'ghost'}
          {...attributes}
          {...listeners}
          className="relative -ml-2 h-auto cursor-grab p-1 text-primary/50"
        >
          <span className="sr-only">{`Move column: ${column.title}`}</span>
          <GripVertical />
        </Button>

        <ColumnActions id={column.id} title={column.title} />
      </CardHeader>

      <CardContent className="flex flex-grow flex-col gap-4 overflow-y-auto overflow-x-hidden p-2">
        <SortableContext items={ordersIds}>
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </SortableContext>
      </CardContent>
    </Card>
  );
}
