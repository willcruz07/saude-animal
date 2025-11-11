'use client';

import { forwardRef, InputHTMLAttributes, useCallback } from 'react';

import { cn } from '@/lib/utils';

interface IPercentageInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'onError'> {
  label?: string;
  value: number;
  onChange: (value: number) => void;
  onError?: string;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  required?: boolean;
}

export const PercentageInput = forwardRef<HTMLInputElement, IPercentageInputProps>(
  ({ label, value, onChange, onError, placeholder = '0.00%', className, disabled, required, ...props }, ref) => {
    const formatPercentage = useCallback((val: number): string => {
      if (isNaN(val) || val === 0) return '0.00%';
      return val.toFixed(2) + '%';
    }, []);

    const formatFromCents = useCallback(
      (cents: number): string => {
        const percentage = cents / 100;
        return formatPercentage(percentage);
      },
      [formatPercentage],
    );

    const toCents = useCallback((val: number): number => {
      return Math.round(val * 100);
    }, []);

    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace' || e.key === 'Delete') {
          e.preventDefault();

          const currentCents = toCents(value);

          if (currentCents === 0) {
            return;
          }

          const newCents = Math.floor(currentCents / 10);
          const newPercentage = newCents / 100;

          onChange(newPercentage);
        }
      },
      [value, toCents, onChange],
    );

    const handleInputChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const inputValue = e.target.value;

        const numericValue = inputValue.replace(/\D/g, '');

        if (!numericValue) {
          onChange(0);
          return;
        }

        const cents = parseInt(numericValue, 10);
        const limitedCents = Math.min(cents, 10000);
        const percentage = limitedCents / 100;

        onChange(percentage);
      },
      [onChange],
    );

    const displayValue = formatFromCents(toCents(value));

    return (
      <div className="space-y-1">
        {label && (
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {label}
            {required && <span className="ml-1 text-red-500">*</span>}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            type="text"
            value={displayValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            className={cn(
              'flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500',
              onError && 'border-red-500 focus:border-red-500 focus:ring-red-500',
              className,
            )}
            {...props}
          />
        </div>
        {onError && <p className="text-sm text-red-500">{onError}</p>}
      </div>
    );
  },
);

PercentageInput.displayName = 'PercentageInput';
