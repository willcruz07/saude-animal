import { HTMLAttributes } from 'react';

type TDivElement = Pick<HTMLAttributes<HTMLButtonElement>, 'className'>;

interface IProps extends TDivElement {
  children: React.ReactNode;
  onClick?(): void;
}

export function CardContainer({ children, className }: IProps) {
  return (
    <div
      className={`h-full w-full rounded-lg border border-slate-200 bg-white shadow-sm ${className} dark:border-slate-800 dark:bg-slate-900`}
    >
      {children}
    </div>
  );
}
