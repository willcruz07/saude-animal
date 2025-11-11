import { ICustomer } from '@/store/useCustomers/types';
import { ColumnDef } from '@tanstack/react-table';

export const customerColumns: Array<ColumnDef<ICustomer>> = [
  {
    accessorKey: 'name',
    header: 'Nome',
  },
  {
    accessorKey: 'phone',
    header: 'Telefone',
  },
  {
    accessorKey: 'address.street',
    header: 'Endereço',
  },
  {
    accessorKey: 'address.neighborhood',
    header: 'Bairro',
  },
];
