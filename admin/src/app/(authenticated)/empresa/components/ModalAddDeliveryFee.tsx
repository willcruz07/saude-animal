import { useCallback, useEffect } from 'react';

import { Button } from '@/components/Button';
import { CurrencyInput } from '@/components/CurrencyInput';
import { Input } from '@/components/Input';
import { Dialog, DialogContent, DialogFooter, DialogTitle } from '@/components/ui/dialog';

import { formattedCurrency } from '@/lib/utils';

import { useCompanyForm } from '@/hook/useCompanyForm';
import { IPaymentAndFee } from '@/store/useCompany/types';
import { useFormik } from 'formik';
import { CircleX } from 'lucide-react';
import { v4 as uuid } from 'uuid';

export interface IModalDeliveryFee {
  onClose(): void;
  isVisible: boolean;
  data?: IPaymentAndFee;
}

export function ModalDelivery({ onClose, isVisible, data }: IModalDeliveryFee) {
  const { formik: formikCompany } = useCompanyForm();

  const formik = useFormik({
    initialValues: {
      id: '',
      name: '',
      value: 0,
    },
    onSubmit: (data) => handleSubmit(data),
  });

  useEffect(() => {
    if (isVisible) {
      formik.setValues({
        id: data?.id ?? uuid(),
        name: data?.name ?? '',
        value: data?.value ?? 0,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isVisible]);

  const handleSubmit = useCallback(
    (data: IPaymentAndFee) => {
      const baseData = formikCompany.values.deliveryFee.filter((v) => v.id !== data.id);
      formikCompany.setFieldValue('deliveryFee', [
        ...baseData,
        { id: data.id, name: data.name, value: formattedCurrency(data.value, true) },
      ]);

      onClose();
    },
    [formikCompany, onClose],
  );

  return (
    <Dialog onOpenChange={() => onClose()} open={isVisible}>
      <DialogContent className="flex max-w-96 flex-col">
        <div className="mb-2 flex justify-between">
          <DialogTitle className="text-md text-slate-600">Cadastrar Taxa de entrega</DialogTitle>

          <CircleX onClick={() => onClose()} className="size-5 text-slate-700 hover:cursor-pointer" />
        </div>

        <div className="flex flex-col gap-4 py-2">
          <Input label="Nome:" value={formik.values.name} onChange={formik.handleChange('name')} />
          <CurrencyInput
            label="Valor:"
            value={formik.values.value}
            onChange={(value) => formik.setFieldValue('value', value)}
          />
        </div>
        <DialogFooter>
          <Button className="flex-1" label={'Salvar'} onClick={() => formik.handleSubmit()} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
