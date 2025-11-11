import { Label } from './ui/label';
import { Switch as SwitchUI } from './ui/switch';

interface IProps {
  label: string;
  value: boolean;
  onChange(value: boolean): void;
  disabled?: boolean;
}

export function Switch({ label, onChange, value, disabled }: IProps) {
  return (
    <div className="flex items-center gap-2">
      <SwitchUI
        disabled={disabled}
        checked={value}
        onCheckedChange={(e: boolean) => onChange(e)}
        className=""
        id={label}
      />
      <Label className="font-normal text-slate-600" htmlFor={label}>
        {label}
      </Label>
    </div>
  );
}
