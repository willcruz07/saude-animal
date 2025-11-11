import { CardContainer } from '@/components/CardContainer';
import { Input } from '@/components/Input';

import { IAddress } from '@/models/appTypes';

import { formattedZipCode } from '@/lib/utils';

import { useCompanyForm } from '@/hook/useCompanyForm';

export function CompanyAddress() {
  const { formik } = useCompanyForm();

  return (
    <CardContainer className="grid gap-4 p-4 md:grid-cols-3">
      <h1 className="mb-4 font-semibold text-slate-600 md:col-span-2">Endereço</h1>
      <Input
        className="md:col-span-3"
        value={formik.values?.address?.mapLink}
        onChange={(value) => formik.setFieldValue('address.mapLink', value)}
        label="Link do maps:"
      />
      <Input
        value={formattedZipCode(formik.values?.address?.zipCode ?? '')}
        onChange={(value) => formik.setFieldValue('address.zipCode', value)}
        label="CEP:"
        onError={(formik.errors.address as unknown as IAddress)?.zipCode}
      />
      <Input
        value={formik.values.address?.city}
        onChange={(value) => formik.setFieldValue('address.city', value)}
        label="Cidade:"
        onError={(formik.errors.address as unknown as IAddress)?.city}
      />
      <Input
        value={formik.values.address?.neighborhood}
        onChange={(value) => formik.setFieldValue('address.neighborhood', value)}
        label="Bairro:"
        onError={(formik.errors.address as unknown as IAddress)?.neighborhood}
      />
      <Input
        value={formik.values.address?.street}
        onChange={(value) => formik.setFieldValue('address.street', value)}
        label="Endereço:"
        onError={(formik.errors.address as unknown as IAddress)?.street}
      />
      <Input
        value={formik.values.address?.complement}
        onChange={(value) => formik.setFieldValue('address.complement', value)}
        label="Complemento:"
      />
      <Input
        value={formik.values.address?.referencie}
        onChange={(value) => formik.setFieldValue('address.referencie', value)}
        label="Ponto de referencia:"
      />
    </CardContainer>
  );
}
