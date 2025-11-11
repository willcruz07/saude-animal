import { User } from 'lucide-react';

import { Button } from './Button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuTrigger } from './ui/dropdown-menu';

export function ButtonUserMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button label="" variant={'ghost'} className="text-slate-600" lefIcon={<User className="text-slate-600" />} />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuLabel>Wellen Cruz</DropdownMenuLabel>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
