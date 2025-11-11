import { useState } from 'react';

import { Button } from '@/components/Button';
import { CardContainer } from '@/components/CardContainer';
import { DataTable } from '@/components/DataTable';
import { Tooltip } from '@/components/Tooltip';

import { formattedCurrency } from '@/lib/utils';

import { useCompanyForm } from '@/hook/useCompanyForm';
import { IPaymentAndFee, IDiscountCoupon } from '@/store/useCompany/types';
import { ColumnDef } from '@tanstack/react-table';
import { NotebookPen, Trash2 } from 'lucide-react';

import { ModalDelivery } from './ModalAddDeliveryFee';
import { ModalPaymentMethods } from './ModalAddPaymentMethods';
import { ModalDiscountCoupons } from './ModalDiscountCoupons';

const feePerNeighborhood: Array<ColumnDef<IPaymentAndFee>> = [
  {
    header: 'Bairro',
    accessorKey: 'name',
  },
  {
    header: 'Taxa',
    accessorKey: 'value',
    enableSorting: true,
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue('value'));

      return <span>R$: {formattedCurrency(amount)}</span>;
    },
  },
];

const payments: Array<ColumnDef<IPaymentAndFee>> = [
  {
    header: 'Pagamentos',
    accessorKey: 'name',
  },
  {
    header: 'Taxa',
    accessorKey: 'value',
    cell: ({ row }) => {
      const val = parseFloat(row.getValue('value'));

      if (isNaN(val) || val === 0) return <span>0%</span>;

      return <span>{val.toFixed(2) + '%'}</span>;
    },
  },
];

const discountCoupons: Array<ColumnDef<IDiscountCoupon>> = [
  {
    header: 'Nome do Cupom',
    accessorKey: 'name',
  },
  {
    header: 'Desconto',
    accessorKey: 'percent',
    cell: ({ row }) => {
      const percent = row.getValue('percent') as number;
      return <span>{percent}%</span>;
    },
  },
  {
    header: 'Expira em',
    accessorKey: 'expireDate',
    cell: ({ row }) => {
      const date = new Date(row.getValue('expireDate'));
      const now = new Date();
      const isExpired = date < now;

      return (
        <span className={isExpired ? 'text-red-500' : 'text-green-600'}>
          {date.toLocaleDateString('pt-BR')}
          {isExpired && ' (Expirado)'}
        </span>
      );
    },
  },
];

export function CompanyPeerAndPayments() {
  const { formik } = useCompanyForm();

  const [modalDeliveryFee, setModalDeliveryFee] = useState<{ isVisible: boolean; data?: IPaymentAndFee }>({
    isVisible: false,
  });
  const [modalPaymentMethods, setModalPaymentMethods] = useState<{ isVisible: boolean; data?: IPaymentAndFee }>({
    isVisible: false,
  });
  const [modalDiscountCoupons, setModalDiscountCoupons] = useState<{ isVisible: boolean; data?: IDiscountCoupon }>({
    isVisible: false,
  });

  return (
    <>
      <CardContainer className="grid gap-4 p-4 lg:grid-cols-3">
        <h1 className="mb-4 font-semibold text-slate-600 lg:col-span-3">Taxas, Pagamentos e Cupons</h1>

        <div className="max-h-96 overflow-y-auto rounded-lg border">
          <div className="flex justify-between px-4 pt-4">
            <h3 className="text-sm font-semibold text-slate-400">Taxa por bairro</h3>
            <Button
              className="h-10"
              label="Adicionar"
              onClick={() =>
                setModalDeliveryFee({
                  isVisible: true,
                  data: undefined,
                })
              }
            />
          </div>

          <DataTable
            columns={feePerNeighborhood}
            data={formik.values.deliveryFee}
            onAction={() => {
              return (
                <div className="flex gap-4">
                  <Tooltip label="Excluir">
                    <Trash2 className="size-5 cursor-pointer text-slate-500" />
                  </Tooltip>

                  <Tooltip label="Editar">
                    <NotebookPen className="size-5 cursor-pointer text-slate-500" />
                  </Tooltip>
                </div>
              );
            }}
          />
        </div>

        <div className="max-h-96 overflow-y-auto rounded-lg border">
          <div className="flex justify-between px-4 pt-4">
            <h3 className="text-sm font-semibold text-slate-400">Formas de pagamento</h3>
            <Button
              className="h-10"
              label="Adicionar"
              onClick={() =>
                setModalPaymentMethods({
                  isVisible: true,
                  data: undefined,
                })
              }
            />
          </div>

          <DataTable
            columns={payments}
            data={formik.values.paymentMethods}
            onAction={() => {
              return (
                <div className="flex gap-4">
                  <Tooltip label="Excluir">
                    <Trash2 className="size-5 cursor-pointer text-slate-500" />
                  </Tooltip>

                  <Tooltip label="Editar">
                    <NotebookPen className="size-5 cursor-pointer text-slate-500" />
                  </Tooltip>
                </div>
              );
            }}
          />
        </div>

        <div className="max-h-96 overflow-y-auto rounded-lg border">
          <div className="flex justify-between px-4 pt-4">
            <h3 className="text-sm font-semibold text-slate-400">Cupons de Desconto</h3>
            <Button
              className="h-10"
              label="Adicionar"
              onClick={() =>
                setModalDiscountCoupons({
                  isVisible: true,
                  data: undefined,
                })
              }
            />
          </div>

          <DataTable
            columns={discountCoupons}
            data={formik.values.discountCoupons || []}
            onAction={(row) => {
              const coupon = row as IDiscountCoupon;
              return (
                <div className="flex gap-4">
                  <Tooltip label="Excluir">
                    <Trash2
                      className="size-5 cursor-pointer text-slate-500"
                      onClick={() => {
                        const updatedCoupons = (formik.values.discountCoupons || []).filter((c) => c.id !== coupon.id);
                        formik.setFieldValue('discountCoupons', updatedCoupons);
                      }}
                    />
                  </Tooltip>

                  <Tooltip label="Editar">
                    <NotebookPen
                      className="size-5 cursor-pointer text-slate-500"
                      onClick={() =>
                        setModalDiscountCoupons({
                          isVisible: true,
                          data: coupon,
                        })
                      }
                    />
                  </Tooltip>
                </div>
              );
            }}
          />
        </div>
      </CardContainer>

      <ModalDelivery
        isVisible={modalDeliveryFee.isVisible}
        data={modalDeliveryFee.data}
        onClose={() =>
          setModalDeliveryFee((pS) => ({
            ...pS,
            isVisible: false,
          }))
        }
      />

      <ModalPaymentMethods
        isVisible={modalPaymentMethods.isVisible}
        data={modalPaymentMethods.data}
        onClose={() =>
          setModalPaymentMethods((pS) => ({
            ...pS,
            isVisible: false,
          }))
        }
      />

      <ModalDiscountCoupons
        isVisible={modalDiscountCoupons.isVisible}
        data={modalDiscountCoupons.data}
        onClose={() =>
          setModalDiscountCoupons((pS) => ({
            ...pS,
            isVisible: false,
          }))
        }
      />
    </>
  );
}
