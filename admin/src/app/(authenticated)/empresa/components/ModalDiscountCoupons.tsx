import { useCallback, useEffect } from 'react';

import { Button } from '@/components/Button';
import { DatePicker } from '@/components/DatePicker';
import { Input } from '@/components/Input';
import { PercentageInput } from '@/components/PercentageInput';
import { Dialog, DialogContent, DialogFooter, DialogTitle } from '@/components/ui/dialog';

import { useCompanyForm } from '@/hook/useCompanyForm';
import { IDiscountCoupon } from '@/store/useCompany/types';
import { useFormik } from 'formik';
import { CircleX } from 'lucide-react';
import { v4 as uuid } from 'uuid';

export interface IProps {
  onClose(): void;
  isVisible: boolean;
  data?: IDiscountCoupon;
}

export function ModalDiscountCoupons({ onClose, isVisible, data }: IProps) {
  const { formik: formikCompany } = useCompanyForm();

  const formik = useFormik({
    initialValues: {
      id: '',
      name: '',
      percent: 0,
      expireDate: '',
    },
    onSubmit: (values) => {
      const couponData: IDiscountCoupon = {
        id: values.id,
        name: values.name,
        percent: values.percent,
        expireDate: new Date(values.expireDate),
      };
      handleSubmit(couponData);
    },
  });

  useEffect(() => {
    if (isVisible) {
      formik.setValues({
        id: data?.id ?? uuid(),
        name: data?.name ?? '',
        percent: data?.percent ?? 0,
        expireDate: data?.expireDate ? new Date(data.expireDate).toISOString().split('T')[0] : '',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isVisible]);

  const handleSubmit = useCallback(
    (data: IDiscountCoupon) => {
      const baseData = formikCompany.values.discountCoupons.filter((v) => v.id !== data.id);
      formikCompany.setFieldValue('discountCoupons', [
        ...baseData,
        {
          id: data.id,
          name: data.name,
          percent: data.percent,
          expireDate: new Date(data.expireDate),
        },
      ]);

      onClose();
    },
    [formikCompany, onClose],
  );

  return (
    <Dialog onOpenChange={() => onClose()} open={isVisible}>
      <DialogContent className="flex max-w-96 flex-col">
        <div className="mb-2 flex justify-between">
          <DialogTitle className="text-md text-slate-600">
            {data ? 'Editar Cupom de Desconto' : 'Cadastrar Cupom de Desconto'}
          </DialogTitle>

          <CircleX onClick={() => onClose()} className="size-5 text-slate-700 hover:cursor-pointer" />
        </div>

        <div className="flex flex-col gap-4 py-2">
          <Input
            label="Nome:"
            value={formik.values.name}
            onChange={formik.handleChange('name')}
            placeholder="Ex: DESCONTO10, PROMO20"
          />
          <PercentageInput
            label="Percentual de Desconto:"
            value={formik.values.percent}
            onChange={(value) => formik.setFieldValue('percent', value)}
            placeholder="0.00%"
            required
          />
          <DatePicker
            label="Data de Expiração:"
            value={formik.values.expireDate ? new Date(formik.values.expireDate) : null}
            onChange={(value) => formik.setFieldValue('expireDate', value)}
          />
        </div>
        <DialogFooter>
          <Button className="flex-1" label={'Salvar'} onClick={() => formik.handleSubmit()} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
