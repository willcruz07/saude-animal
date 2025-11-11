import { CardContainer } from '@/components/CardContainer';
import { Skeleton } from '@/components/ui/skeleton';

export function SkeletonCompany() {
  return (
    <CardContainer className="grid gap-4 p-4 md:grid-cols-2">
      <div className="mb-4 flex justify-between md:col-span-2">
        <h1 className="mb-2 font-semibold text-slate-600 md:col-span-2">Empresa</h1>

        <Skeleton className="h-12 w-28" />
      </div>

      <div className="flex flex-1 items-end gap-2 md:col-span-2">
        <Skeleton className="h-12 w-28 flex-1" />
      </div>

      <div
        className={`mt-6 grid items-center gap-y-4 rounded-lg border border-dashed p-2 transition-shadow ease-in-out hover:shadow-sm md:grid-cols-[min-content_1fr_min-content]`}
      >
        <Skeleton className="h-24 w-24" />
        <Skeleton className="h-24 w-24" />
        <Skeleton className="h-12 w-36" />
      </div>
    </CardContainer>
  );
}
