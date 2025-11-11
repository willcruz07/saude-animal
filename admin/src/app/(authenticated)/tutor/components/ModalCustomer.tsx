import { useCallback, useEffect, useState } from 'react';

import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Dialog, DialogContent, DialogFooter, DialogTitle } from '@/components/ui/dialog';

import { formattedCPForCNPJ, formattedPhone, formattedZipCode } from '@/lib/utils';

import { useCep } from '@/hook/useCep';
import { useMessages } from '@/hook/useMessages';
import { useCustomer } from '@/store/useCustomers';
import { ICustomer } from '@/store/useCustomers/types';
import { useFormik } from 'formik';
import { CircleX, MapPin, Search } from 'lucide-react';

interface IProps {
  onClose(): void;
  isVisible: boolean;
  data?: ICustomer;
}

const initValues: ICustomer = {
  id: '',
  address: {
    city: '',
    complement: '',
    neighborhood: '',
    referencie: '',
    street: '',
    zipCode: '',
    latitude: undefined,
    longitude: undefined,
  },
  document: '',
  name: '',
  phone: '',
};

export function ModalCustomer({ isVisible, onClose, data }: IProps) {
  const { setCustomer } = useCustomer();
  const { onShowMessage } = useMessages();
  const { searchCep, loading: cepLoading, error: cepError } = useCep();
  const [isSearchingCep, setIsSearchingCep] = useState(false);

  const formik = useFormik<ICustomer>({
    initialValues: initValues,
    onSubmit: (data) => handleSubmit(data),
  });

  useEffect(() => {
    if (isVisible && data) {
      formik.setValues({
        ...data,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isVisible, data]);

  const handleCepSearch = useCallback(
    async (cep: string) => {
      const cleanCep = cep.replace(/\D/g, '');

      if (cleanCep.length === 8) {
        setIsSearchingCep(true);

        try {
          const addressData = await searchCep(cleanCep);

          if (addressData) {
            formik.setFieldValue('address.street', addressData.street);
            formik.setFieldValue('address.neighborhood', addressData.neighborhood);
            formik.setFieldValue('address.city', addressData.city);
            formik.setFieldValue('address.state', addressData.state);
            formik.setFieldValue('address.complement', addressData.complement);
            formik.setFieldValue('address.latitude', addressData.latitude);
            formik.setFieldValue('address.longitude', addressData.longitude);

            onShowMessage({
              type: 'MESSAGE',
              title: 'Sucesso!',
              description: 'Endereço encontrado e preenchido automaticamente',
              buttonText: 'Ok',
              isVisible: true,
              messageType: 'success',
            });
          } else {
            onShowMessage({
              type: 'MESSAGE',
              title: 'Atenção!',
              description: cepError || 'CEP não encontrado',
              buttonText: 'Ok',
              isVisible: true,
              messageType: 'warning',
            });
          }
        } catch (error) {
          onShowMessage({
            type: 'MESSAGE',
            title: 'Erro!',
            description: 'Erro ao buscar CEP',
            buttonText: 'Ok',
            isVisible: true,
            messageType: 'error',
          });
        } finally {
          setIsSearchingCep(false);
        }
      }
    },
    [searchCep, formik, onShowMessage, cepError],
  );

  const handleSubmit = useCallback(
    async (dataForm: ICustomer) => {
      await setCustomer({
        ...dataForm,
        id: data?.id || '',
      });
      onShowMessage({
        type: 'MESSAGE',
        title: 'Atenção!',
        description: `Cliente ${data?.id ? 'atualizado' : 'cadastrado'} com sucesso`,
        buttonText: 'Ok',
        isVisible: true,
        callback: () => onClose(),
      });
    },
    [setCustomer, onShowMessage, data, onClose],
  );

  return (
    <Dialog onOpenChange={() => onClose()} open={isVisible}>
      <DialogContent className="flex min-w-[600px] flex-col">
        <div className="mb-2 flex justify-between">
          <DialogTitle className="text-md text-slate-600">Cadastrar clientes</DialogTitle>

          <CircleX onClick={() => onClose()} className="size-5 text-slate-700 hover:cursor-pointer" />
        </div>

        <div className="grid grid-cols-2 gap-4 py-2">
          <Input
            className="col-span-2"
            label="Nome:"
            placeholder="Digite o nome do cliente"
            value={formik.values.name}
            onChange={formik.handleChange('name')}
          />
          <Input
            placeholder="(xx) 9xxxx-xxxx"
            label="Phone:"
            value={formattedPhone(formik.values.phone)}
            onChange={formik.handleChange('phone')}
          />
          <Input
            placeholder="000.000.000-00"
            label="CPF:"
            value={formattedCPForCNPJ(formik.values.document)}
            onChange={formik.handleChange('document')}
          />
        </div>

        <div className="grid grid-cols-2 gap-4 py-2">
          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                label="CEP:"
                value={formattedZipCode(formik.values.address.zipCode)}
                onChange={(value) => {
                  formik.handleChange('address.zipCode')(value);
                  if (value.replace(/\D/g, '').length === 8) {
                    handleCepSearch(value);
                  }
                }}
                placeholder="00000-000"
              />
            </div>
            <div className="flex items-end">
              <Button
                variant="outline"
                className="h-11 w-11 p-0"
                onClick={() => handleCepSearch(formik.values.address.zipCode)}
                disabled={isSearchingCep || cepLoading}
                label=""
                lefIcon={<Search className="h-4 w-4" />}
              />
            </div>
          </div>
          <Input
            placeholder="Digite o bairro"
            label="Bairro:"
            value={formik.values.address.neighborhood}
            onChange={formik.handleChange('address.neighborhood')}
          />
          <Input
            placeholder="Digite o endereço"
            className="col-span-2"
            label="Endereço:"
            value={formik.values.address.street}
            onChange={formik.handleChange('address.street')}
          />
          <Input
            placeholder="Digite o complemento"
            className="col-span-2"
            label="Complemento:"
            value={formik.values.address.complement}
            onChange={formik.handleChange('address.complement')}
          />
          <Input
            placeholder="Digite o ponto de referência"
            className="col-span-2"
            label="Ponto de referência:"
            value={formik.values.address.referencie}
            onChange={formik.handleChange('address.referencie')}
          />

          {formik.values.address.latitude && formik.values.address.longitude && (
            <div className="col-span-2 flex items-center gap-2 rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
              <MapPin className="h-4 w-4 text-slate-500" />
              <span className="text-sm text-slate-600 dark:text-slate-400">
                Coordenadas: {formik.values.address.latitude.toFixed(6)}, {formik.values.address.longitude.toFixed(6)}
              </span>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button className="flex-1" label={'Salvar'} onClick={formik.handleSubmit} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
