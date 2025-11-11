import { Checkbox as CheckboxUI } from './ui/checkbox';
import { Label } from './ui/label';

interface IProps {
  label?: string;
  id?: string;
  value?: boolean;
  onChange?(value: boolean): void;
  disabled?: boolean;
}

export function Checkbox({ label, onChange, value, disabled, id }: IProps) {
  return (
    <div className="flex items-center gap-2">
      <CheckboxUI
        disabled={disabled}
        checked={value}
        onCheckedChange={(e: boolean) => onChange && onChange(e)}
        className=""
        id={id ?? label}
      />
      {label && (
        <Label className="font-normal text-slate-600" htmlFor={id ?? label}>
          {label}
        </Label>
      )}
    </div>
  );
}
