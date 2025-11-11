'use client';

import { Dispatch, HTMLAttributes, SetStateAction, useEffect, useMemo, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { ChevronDown } from 'lucide-react';

import { Label } from './ui/label';

type TDivElement = Pick<HTMLAttributes<HTMLDivElement>, 'className'>;

type Option = { label: string; value: string };

interface ISelectProps extends TDivElement {
  placeholder: string;
  options: Option[];
  selectedOptions: string[];
  label: string;
  disabled?: boolean;
  onError?: string;
  setSelectedOptions: Dispatch<SetStateAction<string[]>>;
}
export const MultiSelect = ({
  placeholder,
  options: values,
  selectedOptions: selectedItems,
  setSelectedOptions: setSelectedItems,
  className,
  label,
  disabled,
  onError,
}: ISelectProps) => {
  const [widthContent, setWidthContent] = useState(0);
  const ref = useRef<HTMLButtonElement>(null);

  const handleSelectChange = (value: string) => {
    if (!selectedItems.includes(value)) {
      // setSelectedItems((prev) => [...prev, value]);
      setSelectedItems([...selectedItems, value]);
    } else {
      const referencedArray = [...selectedItems];
      const indexOfItemToBeRemoved = referencedArray.indexOf(value);
      referencedArray.splice(indexOfItemToBeRemoved, 1);
      setSelectedItems(referencedArray);
    }
  };

  const isOptionSelected = (value: string): boolean => {
    return selectedItems.includes(value) ? true : false;
  };

  const labelOnError = useMemo(() => {
    return onError ? 'text-red-500 dark:text-red-900' : 'text-slate-500';
  }, [onError]);

  useEffect(() => {
    if (ref.current?.offsetWidth) {
      setWidthContent(ref.current?.offsetWidth);
    }
  }, [ref.current]);

  return (
    <div className={`flex flex-col gap-2 bg-white dark:bg-transparent ${className}`}>
      <Label aria-disabled={disabled} className={` ${labelOnError}`} htmlFor={label}>
        {label}
      </Label>
      <DropdownMenu>
        <DropdownMenuTrigger asChild className={`w-full ${className}`}>
          <Button ref={ref} variant="outline" className="flex w-full items-center justify-between">
            <div className="flex w-full overflow-hidden">
              {selectedItems.length <= 0 && <span className="text-slate-300 dark:text-slate-600">{placeholder}</span>}
              {selectedItems.length > 0 && (
                <span className="block overflow-hidden text-ellipsis whitespace-nowrap">
                  {selectedItems.join(', ')}
                </span>
              )}
            </div>
            <ChevronDown className="h-4 w-4 opacity-50" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          style={{ width: widthContent > 0 ? widthContent : undefined }}
          className={`${className}`}
          onCloseAutoFocus={(e) => e.preventDefault()}
        >
          {values.map((value: ISelectProps['options'][0], index: number) => {
            return (
              <DropdownMenuCheckboxItem
                className="cursor-pointer"
                onSelect={(e) => e.preventDefault()}
                key={index}
                checked={isOptionSelected(value.value)}
                onCheckedChange={() => handleSelectChange(value.value)}
              >
                {value.label}
              </DropdownMenuCheckboxItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
      {onError && <span className="text-xs italic text-red-600 dark:text-red-900">{onError ?? ''}</span>}
    </div>
  );
};
