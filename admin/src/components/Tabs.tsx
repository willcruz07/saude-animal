import { HTMLAttributes } from 'react';

import { Tabs as TabsUI, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

type TDivElement = Pick<HTMLAttributes<HTMLDivElement>, 'className'>;

interface IDataTabs {
  label: string;
  value: string;
  children: React.ReactNode;
}

interface IProps extends TDivElement {
  data: Array<IDataTabs>;
  defaultValue: string;
  tabHeaderClassName?: string;
  containerClassName?: string;
  activeTabClassName?: string;
  childrenHeaderLeft?: React.ReactNode;
  childrenHeaderRight?: React.ReactNode;
}

export function Tabs({
  data,
  defaultValue,
  className,
  tabHeaderClassName,
  containerClassName,
  childrenHeaderLeft,
  childrenHeaderRight,
  activeTabClassName,
}: IProps) {
  return (
    <TabsUI defaultValue={defaultValue} className={className}>
      <div className={containerClassName}>
        {childrenHeaderLeft}
        <TabsList
          className={`flex h-14 w-full rounded-lg ${tabHeaderClassName} border bg-slate-100 shadow-sm dark:border-slate-800 dark:bg-slate-900`}
        >
          {data.map(({ label, value }) => (
            <TabsTrigger
              className={`h-full px-6 text-sm font-semibold text-slate-600 data-[state=active]:bg-gradient-to-br data-[state=active]:from-white data-[state=active]:to-white data-[state=active]:font-bold data-[state=active]:text-slate-700 data-[state=active]:dark:from-slate-800 data-[state=active]:dark:to-slate-600 data-[state=active]:dark:text-slate-200 ${activeTabClassName}`}
              key={value}
              value={value}
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        {childrenHeaderRight}
      </div>

      {data?.map(({ children, value }) => {
        return (
          <TabsContent className="flex w-full flex-grow data-[state=inactive]:hidden" key={value} value={value}>
            {children}
          </TabsContent>
        );
      })}
    </TabsUI>
  );
}
