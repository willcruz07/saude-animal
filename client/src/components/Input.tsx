import { ForwardedRef, HTMLAttributes, useMemo, useState } from 'react';

import { TIconTypes } from '@/models/appTypes';

import { Eye, EyeOff } from 'lucide-react';

import { Input as InputUI } from './ui/input';
import { Label } from './ui/label';

type TDivElement = Pick<HTMLAttributes<HTMLDivElement>, 'className'>;

interface IProps extends TDivElement {
  label: string;
  value?: string;
  onChange?(value: string): void;
  disabled?: boolean;
  onError?: string;
  onHelper?: string;
  password?: boolean;
  placeholder?: string;
  maxLength?: number;
  icon?: React.ReactNode;
  classNameInput?: string;
  classNameContainer?: string;
  type?: 'text' | 'number' | 'search' | 'email' | 'url' | 'tel';
  inputMode?: 'text' | 'numeric' | 'tel' | 'email' | 'url' | 'search' | 'decimal';
  inputRef?: ForwardedRef<HTMLInputElement>;
  onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  onKeyUp?: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  navigationId?: string;
}

export function Input({
  label,
  onChange,
  value,
  disabled,
  onHelper,
  onError,
  placeholder,
  password,
  className,
  type = 'text',
  inputMode,
  inputRef,
  maxLength,
  classNameInput,
  classNameContainer,
  icon,
  onKeyDown,
  onKeyUp,
  navigationId,
}: IProps) {
  const [, setIsFocused] = useState(false);
  const [passwordIsVisible, setPasswordIsVisible] = useState(password);

  const inputOnError = useMemo(() => {
    return onError ? 'border-red-500 dark:border-red-950' : '';
  }, [onError]);

  const labelOnerror = useMemo(() => {
    return onError ? '!text-red-500 dark:text-red-900' : '!text-slate-700';
  }, [onError]);

  const EyeIcon = useMemo((): TIconTypes => {
    return passwordIsVisible ? Eye : EyeOff;
  }, [passwordIsVisible]);

  const getInputMode = useMemo(() => {
    if (inputMode) return inputMode;

    switch (type) {
      case 'tel':
        return 'tel';
      case 'number':
        return 'numeric';
      case 'email':
        return 'email';
      case 'url':
        return 'url';
      case 'search':
        return 'search';
      default:
        return 'text';
    }
  }, [type, inputMode]);

  return (
    <div className={`flex flex-col gap-2 dark:bg-transparent ${className}`}>
      <Label aria-disabled={disabled} className={`${labelOnerror}`} htmlFor={label}>
        {label}
      </Label>
      <div
        className={`flex h-10 items-center overflow-hidden rounded-md border bg-white ${inputOnError} border-input pr-3 transition-all ease-in-out ${classNameContainer}`}
      >
        {icon && icon}
        <InputUI
          ref={inputRef}
          id={label}
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          maxLength={maxLength}
          type={password && passwordIsVisible ? 'password' : type}
          inputMode={getInputMode}
          min={type === 'number' ? '0' : undefined}
          className={`${inputOnError} bg-transparent placeholder:text-slate-300 dark:bg-transparent ${classNameInput}`}
          onChange={(e) => onChange && onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={onKeyDown}
          onKeyUp={onKeyUp}
          data-navigation-id={navigationId}
        />
        {password && (
          <EyeIcon onClick={() => setPasswordIsVisible((pS) => !pS)} className="cursor-pointer text-slate-400" />
        )}
      </div>
      {onError && <span className="text-xs italic text-red-600 dark:text-red-900">{onError ?? ''}</span>}
      {onHelper && <span className="text-xs italic text-slate-400 dark:text-slate-400">{onHelper ?? ''}</span>}
    </div>
  );
}
