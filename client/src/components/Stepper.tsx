'use client';

import { cn } from '@/lib/utils';

import { Check } from 'lucide-react';

type StepperProps = {
  steps: string[];
  current: number; // 0-index
  onStepChange?: (idx: number) => void;
};

export function Stepper({ steps, current, onStepChange }: StepperProps) {
  // const pct = steps.length > 1 ? current / (steps.length - 1) : 1;
  return (
    <div className="relative w-full">
      <div className="absolute left-0 right-0 top-1/2 h-[2px] -translate-y-1/2 bg-muted" aria-hidden />
      {/* <div
        className="absolute left-0 top-1/2 h-[2px] -translate-y-1/2 bg-emerald-500 transition-all"
        style={{ width: `${pct * 100}%` }}
        aria-hidden
      /> */}
      <div className="relative z-10 flex w-full items-center justify-between gap-2">
        {steps.map((label, idx) => {
          const done = idx < current;
          const active = idx === current;
          return (
            <button
              type="button"
              key={label}
              onClick={() => onStepChange?.(idx)}
              aria-current={active ? 'step' : undefined}
              className="group flex flex-1 items-center gap-3"
            >
              <div
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full border text-xs transition-all duration-200',
                  'bg-white/90 shadow-sm backdrop-blur',
                  done ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-muted',
                  active ? 'scale-[1.05] ring-2 ring-emerald-500' : 'group-hover:scale-[1.03]',
                )}
              >
                {done ? <Check className="h-4 w-4" /> : idx + 1}
              </div>
              <span
                className={cn(
                  'text-xs transition-colors',
                  active ? 'font-semibold text-emerald-600' : 'text-muted-foreground group-hover:text-foreground',
                )}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
