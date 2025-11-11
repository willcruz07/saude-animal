import { useMemo } from 'react';

import { Tooltip } from './Tooltip';
import { Label } from './ui/label';

interface IProps {
  label: string;
  value?: string;
  description: string;
  onChange?(value: string): void;
  onError?: boolean;
  disabled?: boolean;
}

export function ColorPicker({ label, value, description, onChange, onError, disabled }: IProps) {
  const inputOnError = useMemo(() => {
    return onError ? 'border-red-500 dark:border-red-950' : '';
  }, [onError]);

  const labelOnerror = useMemo(() => {
    return onError ? 'text-red-500 dark:text-red-900' : 'text-slate-500';
  }, [onError]);

  return (
    <Tooltip label={description}>
      <div className="gap2 flex flex-col">
        {/* <label htmlFor={label} className="mb-2 text-sm font-semibold text-slate-500"> */}
        <Label aria-disabled={disabled} className={` ${labelOnerror} mb-2`} htmlFor={label}>
          {label}
        </Label>
        {/* </label> */}
        <input
          type="color"
          className={`${inputOnError} h-10 w-20 cursor-pointer rounded-lg border border-gray-200 bg-white p-1 disabled:pointer-events-none disabled:opacity-50`}
          id={label}
          value={value}
          title="Choose your color"
          onChange={(e) => onChange && onChange(e.target.value)}
        />
      </div>
    </Tooltip>
  );
}
