import { CardContainer } from '@/components/CardContainer';
import { Input } from '@/components/Input';

import { formattedPhone } from '@/lib/utils';

import { useCompanyForm } from '@/hook/useCompanyForm';

export function CompanyContact() {
  const { formik } = useCompanyForm();

  return (
    <CardContainer className="grid gap-4 p-4 md:grid-cols-2">
      <h1 className="mb-4 font-semibold text-slate-600 md:col-span-2">Contato</h1>
      <Input
        value={formattedPhone(formik.values?.phone)}
        onChange={(value) => formik.setFieldValue('phone', value)}
        label="Telefone principal (Whatsapp):"
        maxLength={15}
        onError={formik.errors.phone}
      />
      <Input
        maxLength={15}
        label="Telefone 2:"
        value={formattedPhone(formik.values?.phone1)}
        onChange={(value) => formik.setFieldValue('phone1', value)}
      />
      <Input
        onError={formik.errors.email}
        label="Email:"
        value={formik.values?.email}
        onChange={(value) => formik.setFieldValue('email', value)}
      />
      <Input
        maxLength={15}
        label="Telefone 3:"
        value={formattedPhone(formik.values?.phone2)}
        onChange={(value) => formik.setFieldValue('phone2', value)}
      />
    </CardContainer>
  );
}
