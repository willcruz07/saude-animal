import { ForwardedRef, HTMLAttributes, useCallback, useMemo, useState } from 'react';

import { Input as InputUI } from './ui/input';
import { Label } from './ui/label';

type TDivElement = Pick<HTMLAttributes<HTMLDivElement>, 'className'>;

interface IProps extends TDivElement {
  label: string;
  value?: number;
  onChange?(value: number): void;
  disabled?: boolean;
  onError?: string;
  onHelper?: string;
  placeholder?: string;
  inputRef?: ForwardedRef<HTMLInputElement>;
}

export function CurrencyInput({
  label,
  onChange,
  value,
  disabled,
  onHelper,
  onError,
  placeholder = 'R$ 0,00',
  className,
  inputRef,
}: IProps) {
  const [isFocused, setIsFocused] = useState(false);

  const formatCurrency = useCallback((cents: number): string => {
    const reais = (cents / 100).toFixed(2);
    const [integerPart, decimalPart] = reais.split('.');

    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    return `R$ ${formattedInteger},${decimalPart}`;
  }, []);

  const displayValue = useMemo(() => {
    if (value === undefined || value === null) return '';
    return formatCurrency(value * 100);
  }, [value, formatCurrency]);

  const handleInput = useCallback(
    (inputValue: string) => {
      const digits = inputValue.replace(/\D/g, '');

      if (digits === '') {
        onChange?.(0);
        return;
      }

      const cents = parseInt(digits, 10);
      const reais = cents / 100;

      onChange?.(reais);
    },
    [onChange],
  );

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    const allowedKeys = [
      'Backspace',
      'Delete',
      'Tab',
      'Escape',
      'Enter',
      'ArrowLeft',
      'ArrowRight',
      'ArrowUp',
      'ArrowDown',
      'Home',
      'End',
    ];

    if (allowedKeys.includes(e.key) || e.ctrlKey || e.metaKey) {
      return;
    }

    if (!/^\d$/.test(e.key)) {
      e.preventDefault();
    }
  }, []);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      handleInput(e.target.value);
    },
    [handleInput],
  );

  const handlePaste = useCallback(
    (e: React.ClipboardEvent<HTMLInputElement>) => {
      e.preventDefault();
      const pastedText = e.clipboardData.getData('text');
      handleInput(pastedText);
    },
    [handleInput],
  );

  const inputOnError = useMemo(() => {
    return onError ? 'border-red-500 dark:border-red-950' : '';
  }, [onError]);

  const labelOnerror = useMemo(() => {
    return onError ? 'text-red-500 dark:text-red-900' : 'text-slate-700';
  }, [onError]);

  return (
    <div className={`flex flex-col gap-2 bg-transparent dark:bg-transparent ${className}`}>
      <Label aria-disabled={disabled} className={` ${labelOnerror}`} htmlFor={label}>
        {label}
      </Label>
      <div
        className={`flex h-10 items-center rounded-md border ${inputOnError} border-input pr-3 transition-all ease-in-out ${
          isFocused ? 'border-2 border-slate-500' : ''
        }`}
      >
        <InputUI
          ref={inputRef}
          id={label}
          value={displayValue}
          disabled={disabled}
          placeholder={placeholder}
          type="text"
          className={`${inputOnError} bg-transparent placeholder:text-slate-300 dark:bg-transparent`}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
      </div>
      {onError && <span className="text-xs italic text-red-600 dark:text-red-900">{onError ?? ''}</span>}
      {onHelper && <span className="text-xs italic text-slate-400 dark:text-slate-400">{onHelper ?? ''}</span>}
    </div>
  );
}
