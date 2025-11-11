import { CardContainer } from '@/components/CardContainer';
import { ColorPicker } from '@/components/ColorPicker';

import { useCompanyForm } from '@/hook/useCompanyForm';
import { IColors } from '@/store/useCompany/types';

export function CompanyColors() {
  const { formik } = useCompanyForm();

  return (
    <CardContainer className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5">
      <h1 className="col-span-2 mb-4 font-semibold text-slate-600 sm:col-span-3 md:col-span-6 lg:col-span-5">
        Cores da empresa
      </h1>
      <ColorPicker
        label="Primária"
        description="Utilizado em todas as cores primárias da aplicação como botões e destaques"
        value={formik.values.colors?.primary}
        onChange={(value) => formik.setFieldValue('colors.primary', value)}
        onError={!!(formik.errors.colors as unknown as IColors)?.primary}
      />
      <ColorPicker
        label="Secundária"
        description="Utilizado em botões de segunda opção no sistema"
        value={formik.values.colors?.secondary}
        onChange={(value) => formik.setFieldValue('colors.secondary', value)}
        onError={!!(formik.errors.colors as unknown as IColors)?.secondary}
      />
      <ColorPicker
        label="Background"
        description="Utilizado na cor de fundo do sistema"
        value={formik.values.colors?.background}
        onChange={(value) => formik.setFieldValue('colors.background', value)}
        onError={!!(formik.errors.colors as unknown as IColors)?.background}
      />
      <ColorPicker
        label="Títulos"
        description="Utilizado em títulos dos textos no sistema"
        value={formik.values.colors?.fontTitle}
        onChange={(value) => formik.setFieldValue('colors.fontTitle', value)}
        onError={!!(formik.errors.colors as unknown as IColors)?.fontTitle}
      />
      <ColorPicker
        label="Textos"
        description="Utilizado em todos os textos padrões do sistema"
        value={formik.values.colors?.fontText}
        onChange={(value) => formik.setFieldValue('colors.fontText', value)}
        onError={!!(formik.errors.colors as unknown as IColors)?.fontText}
      />
      <ColorPicker
        label="Bordas"
        description="Utilizado em linhas e bordas"
        value={formik.values.colors?.lines}
        onChange={(value) => formik.setFieldValue('colors.lines', value)}
        onError={!!(formik.errors.colors as unknown as IColors)?.lines}
      />
      <ColorPicker
        label="Contraste 1"
        description="Utilizado em ícones e textos com contraste nas cores prímaria"
        value={formik.values.colors?.contrast1}
        onChange={(value) => formik.setFieldValue('colors.contrast1', value)}
        onError={!!(formik.errors.colors as unknown as IColors)?.contrast1}
      />
      <ColorPicker
        label="Contraste 2"
        description="Utilizado em ícones e textos com contrate nas cores secundárias "
        value={formik.values.colors?.contrast2}
        onChange={(value) => formik.setFieldValue('colors.contrast2', value)}
        onError={!!(formik.errors.colors as unknown as IColors)?.contrast2}
      />
      <ColorPicker
        label="Alertas"
        description="Utilizado em background de alertas "
        value={formik.values.colors?.warning}
        onChange={(value) => formik.setFieldValue('colors.warning', value)}
        onError={!!(formik.errors.colors as unknown as IColors)?.warning}
      />
      <ColorPicker
        label="Textos de alertas"
        description="Utilizado en textos de alerta "
        value={formik.values.colors?.warningText}
        onChange={(value) => formik.setFieldValue('colors.warningText', value)}
        onError={!!(formik.errors.colors as unknown as IColors)?.warningText}
      />

      {formik.errors?.colors && (
        <span className="col-span-2 text-xs italic text-red-600 dark:text-red-900 sm:col-span-3 md:col-span-6 lg:col-span-9">{`Selecione as cores da empresa`}</span>
      )}
    </CardContainer>
  );
}
