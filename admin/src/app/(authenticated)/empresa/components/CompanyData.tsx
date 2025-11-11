import { useMemo } from 'react';

import { Button } from '@/components/Button';
import { CardContainer } from '@/components/CardContainer';
import { Image } from '@/components/Image';
import { Input } from '@/components/Input';
import { TextArea } from '@/components/TextArea';
import { useToast } from '@/components/ui/use-toast';

import { formattedCPForCNPJ } from '@/lib/utils';

import { useCompanyForm } from '@/hook/useCompanyForm';
import { CloudUpload, Copy, ImageUp } from 'lucide-react';

export function CompanyData() {
  const { formik } = useCompanyForm();
  const { toast } = useToast();
  // const { onShowMessage } = useMessages();

  const thumbnailURL = useMemo(() => {
    if (!formik.values?.thumbnailURL) return null;

    if (typeof formik.values.thumbnailURL === 'string' && formik.values.thumbnailURL !== '') {
      return formik.values.thumbnailURL;
    }

    return URL.createObjectURL(formik.values.thumbnailURL as File);
  }, [formik.values]);

  const logoURL = useMemo(() => {
    if (!formik.values.logoURL) return null;

    if (typeof formik.values.logoURL === 'string' && formik.values.logoURL !== '') {
      return formik.values.logoURL;
    }

    return URL.createObjectURL(formik.values.logoURL as File);
  }, [formik.values.logoURL]);

  // const hasError = useMemo(() => {
  //   return Object.keys(formik.errors).length > 0;
  // }, [formik.errors]);

  return (
    <CardContainer className="grid gap-4 p-4 md:grid-cols-2">
      <div className="mb-4 flex justify-between md:col-span-2">
        <h1 className="mb-2 font-semibold text-slate-600 md:col-span-2">Empresa</h1>

        {/* <Button
          label="Salvar"
          className={`w-28`}
          onClick={() =>
            hasError
              ? onShowMessage({
                  type: 'MESSAGE',
                  messageType: 'error',
                  title: 'Atenção!',
                  description: 'Verifique todos os campos',
                  buttonText: ' Ok',
                  isVisible: true,
                })
              : formik.handleSubmit()
          }
        /> */}
      </div>

      <div className="flex flex-1 items-end gap-2 md:col-span-2">
        <Input
          value={`https://www.clickmenu.net.br/${formik.values?.uid ?? ''}`}
          className="flex-1"
          label="Link de acesso:"
        />
        <Button
          label="Copiar"
          className="h-11"
          variant="secondary"
          lefIcon={<Copy className="mr-2 text-slate-500" />}
          onClick={() => {
            navigator.clipboard.writeText(`https://www.clickmenu.net.br/${formik.values?.uid ?? ''}`);
            toast({
              variant: 'success',
              title: 'Link copiado',
              position: 'top',
            });
          }}
        />
      </div>

      <div
        className={`mt-6 grid items-center gap-y-4 rounded-lg border border-dashed p-2 transition-shadow ease-in-out hover:shadow-sm md:grid-cols-[min-content_1fr_min-content]`}
      >
        {thumbnailURL ? (
          <Image
            classNameModal="rounded-lg h-[80]"
            className="max-w-64 justify-self-center rounded-lg"
            src={thumbnailURL}
            alt="Image"
          />
        ) : (
          <div className="h-24 max-w-24 justify-self-center rounded-lg border border-dashed bg-slate-200 p-6 md:justify-self-start">
            <ImageUp className="m-auto size-10 text-slate-400" />
          </div>
        )}

        <div className="flex flex-col gap-1">
          <h1 className="self-center text-center text-sm font-semibold text-slate-600">
            Selecione uma imagem para a capa
          </h1>
          <h3 className="self-center text-xs text-slate-500">Formatos aceito (*.JPG, *.PNG)</h3>
          <h4 className="self-center text-xs text-slate-500">Resolução recomendada 1300x350</h4>
        </div>

        <Button
          lefIcon={<CloudUpload className="mr-2 text-slate-500" />}
          className="max-w-36 justify-self-center md:justify-self-end"
          label="Upload"
          variant={'outline'}
          acceptFile=".jpg, .png"
          isFileButton
          onFileSelect={(file) => {
            if (file) {
              formik.setFieldValue('thumbnailURL', file);
            }
          }}
        />
      </div>

      <div className="mt-6 grid items-center gap-y-4 rounded-lg border border-dashed p-2 transition-shadow ease-in-out hover:shadow-sm md:grid-cols-3">
        {logoURL ? (
          <Image classNameModal="rounded-lg w-72 h-72" className="max-w-24 rounded-lg" src={logoURL} alt="Image" />
        ) : (
          <div className="h-24 max-w-24 justify-self-center rounded-lg border border-dashed bg-slate-200 p-6 md:justify-self-start">
            <ImageUp className="m-auto size-10 text-slate-400" />
          </div>
        )}
        <div className="flex flex-col gap-1">
          <h1 className="self-center text-center text-sm font-semibold text-slate-600">Selecione uma imagem a logo</h1>
          <h3 className="self-center text-xs text-slate-500"> Formatos aceito (*.JPG, *.PNG)</h3>
          <h4 className="self-center text-xs text-slate-500">Resolução recomendada 150x150</h4>
        </div>

        <Button
          lefIcon={<CloudUpload className="mr-2 text-slate-500" />}
          className="max-w-36 justify-self-center md:justify-self-end"
          label="Upload"
          variant={'outline'}
          isFileButton
          acceptFile=".jpg, .png"
          onFileSelect={(file) => {
            if (file) {
              formik.setFieldValue('logoURL', file);
            }
          }}
        />
      </div>

      <Input
        value={formik.values.name}
        onChange={(value) => formik.setFieldValue('name', value)}
        label="Nome:"
        onError={formik.errors.name}
      />
      <Input
        value={formattedCPForCNPJ(formik.values.document)}
        onChange={(value) => formik.setFieldValue('document', value)}
        label="CPF / CNPJ:"
        maxLength={18}
        onError={formik.errors.document}
      />
      <TextArea
        value={formik.values.about}
        onChange={(value) => formik.setFieldValue('about', value)}
        className="md:col-span-2"
        label="Sobre a empresa:"
        onError={formik.errors.about}
      />
    </CardContainer>
  );
}
