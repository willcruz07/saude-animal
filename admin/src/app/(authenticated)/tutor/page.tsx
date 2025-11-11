'use client';

import { useCallback, useEffect, useState } from 'react';

import { Button } from '@/components/Button';
import { CardContainer } from '@/components/CardContainer';
import { DataTable } from '@/components/DataTable';
import { Input } from '@/components/Input';
import { Tooltip } from '@/components/Tooltip';

import { useMessages } from '@/hook/useMessages';
import { useAuth } from '@/store/useAuth';
import { useCustomer } from '@/store/useCustomers';
import { ICustomer } from '@/store/useCustomers/types';
import { ClipboardPenIcon, NotebookPen, Trash2 } from 'lucide-react';

import { ModalCustomer } from './components/ModalCustomer';
import { customerColumns } from './types';

export default function Customers() {
  const { onShowMessage } = useMessages();
  const { startListenerCostumers, customers, deleteCustomer } = useCustomer();
  const { currentUser } = useAuth();

  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<{ isVisible: boolean; data?: ICustomer }>({ isVisible: false });

  useEffect(() => {
    const unsubscribe = startListenerCostumers();

    return () => (unsubscribe ? unsubscribe() : undefined);
  }, [currentUser]);

  const handleDeleteCustomer = useCallback(
    async (customer: ICustomer) => {
      await deleteCustomer(customer.id);
      onShowMessage({
        type: 'MESSAGE',
        title: 'Atenção!',
        description: 'Cliente deletado com sucesso',
        buttonText: 'Ok',
        isVisible: true,
      });
    },
    [deleteCustomer],
  );

  const filteredCustomers = customers.filter((customer) => {
    return customer.name.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Clientes</h1>
          <p className="text-muted-foreground">Gerencie seus clientes</p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            lefIcon={<ClipboardPenIcon className="mr-2 size-5" />}
            className="mb-2 h-11"
            label="Cadastrar"
            onClick={() => setModal((pS) => ({ ...pS, isVisible: true }))}
          />
        </div>
      </div>
      <div className="mt-6 h-full w-full">
        <CardContainer className="flex flex-col">
          <div className="flex items-end justify-between p-4">
            <div className="flex items-end gap-4">
              <Input
                className="min-w-80"
                value={search}
                onChange={setSearch}
                label="Pesquisar:"
                placeholder="Pesquisar..."
              />
            </div>
          </div>

          <DataTable
            data={filteredCustomers}
            columns={customerColumns}
            pagination
            onAction={(row) => {
              return (
                <div className="flex gap-4">
                  <Tooltip label="Excluir">
                    <Trash2
                      onClick={() => {
                        onShowMessage({
                          type: 'QUESTION',
                          title: 'Atenção!',
                          description: `Deseja realmente deletar o cliente ${row.name} ?`,
                          messageType: 'error',
                          isVisible: true,
                          onConfirm: () => handleDeleteCustomer(row as any),
                        });
                      }}
                      className="size-5 cursor-pointer text-slate-500"
                    />
                  </Tooltip>

                  <Tooltip label="Editar">
                    <NotebookPen
                      onClick={() => setModal((pS) => ({ ...pS, isVisible: true, data: row as any }))}
                      className="size-5 cursor-pointer text-slate-500"
                    />
                  </Tooltip>
                </div>
              );
            }}
          />
        </CardContainer>
      </div>

      <ModalCustomer
        isVisible={modal.isVisible}
        data={modal?.data}
        onClose={() => setModal((pS) => ({ ...pS, isVisible: false }))}
      />
    </>
  );
}
