import { useDndContext } from '@dnd-kit/core';
import { cva } from 'class-variance-authority';

interface IProps {
  children: React.ReactNode;
}

export function BoardContainer({ children }: IProps) {
  const dndContext = useDndContext();

  const variations = cva('overflow-x-auto px-2  pb-4 md:px-0 flex lg:justify-start', {
    variants: {
      dragging: {
        default: '',
        active: 'snap-none',
      },
    },
  });
  return (
    <div
      className={variations({
        dragging: dndContext.active ? 'active' : 'default',
      })}
    >
      <div className="flex flex-row items-start justify-center gap-4">{children}</div>
    </div>
  );
}
