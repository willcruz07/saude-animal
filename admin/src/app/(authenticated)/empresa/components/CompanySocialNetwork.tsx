import { CardContainer } from '@/components/CardContainer';
import { Input } from '@/components/Input';

import { useCompanyForm } from '@/hook/useCompanyForm';

export function CompanySocialNetwork() {
  const { formik } = useCompanyForm();

  return (
    <CardContainer className="grid gap-4 p-4">
      <h1 className="mb-4 font-semibold text-slate-600">Rede Social</h1>
      <Input
        value={formik.values?.socialNetwork?.facebook}
        onChange={(value) => formik.setFieldValue('socialNetwork.facebook', value)}
        label="Facebook:"
      />
      <Input
        value={formik.values?.socialNetwork?.instagram}
        onChange={(value) => formik.setFieldValue('socialNetwork.instagram', value)}
        label="Instagram:"
      />
      <Input
        value={formik.values?.socialNetwork?.twitter}
        onChange={(value) => formik.setFieldValue('socialNetwork.twitter', value)}
        label="Twitter:"
      />
    </CardContainer>
  );
}
