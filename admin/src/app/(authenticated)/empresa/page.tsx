/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useMemo } from 'react';

import { Button } from '@/components/Button';

import { CompanyFormContext } from '@/hook/useCompanyForm';
import { useMessages } from '@/hook/useMessages';
import { useAuth } from '@/store/useAuth';
import { useCompany } from '@/store/useCompany';
import { companyModel, ICompany } from '@/store/useCompany/types';
import { useFormik } from 'formik';

import { CompanyAddress } from './components/CompanyAddress';
import { CompanyColors } from './components/CompanyColors';
import { CompanyContact } from './components/CompanyContact';
import { CompanyData } from './components/CompanyData';
import { CompanyOfficeHour } from './components/CompanyOfficeHour';
import { CompanyPeerAndPayments } from './components/CompanyPeerAndPayments';
import { CompanySocialNetwork } from './components/CompanySocialNetwork';
import { CompanyWhatsAppConfig } from './components/CompanyWhatsAppConfig';
import { SkeletonCompany } from './components/Skeleton';
import { validationFormCompany } from './types';

export default function Dashboard() {
  const { startListenerCompanyData, companyData, setCompanyData } = useCompany();
  const { currentUser } = useAuth();
  const { onShowMessage } = useMessages();

  useEffect(() => {
    const unsubscribe = startListenerCompanyData();

    return () => (unsubscribe ? unsubscribe() : undefined);
  }, [currentUser]);

  const formik = useFormik<ICompany>({
    initialValues: companyModel,
    validateOnChange: true,
    validationSchema: validationFormCompany,
    onSubmit: (data) => {
      onShowMessage({
        type: 'QUESTION',
        isVisible: true,
        title: 'Atenção!',
        description: 'Confirma a alteração dos dados da empresa?',
        onConfirm: async () => {
          await setCompanyData(data).then(() => {
            setTimeout(() => {
              onShowMessage({
                type: 'MESSAGE',
                isVisible: true,
                title: 'Atenção!',
                description: 'Dados da empresa alterados com sucesso',
                buttonText: 'Ok',
              });
            }, 200);
          });
        },
      });
    },
  });

  useEffect(() => {
    formik.setValues({
      ...companyData,
    });
  }, [companyData]);

  const hasError = useMemo(() => {
    return Object.keys(formik.errors).length > 0;
  }, [formik.errors]);

  // return (
  //   <div className="mt-6 flex flex-col gap-4 pb-6">
  //     <SkeletonCompany />
  //   </div>
  // );

  return (
    <CompanyFormContext.Provider value={{ formik: formik as any }}>
      <div className="mt-6 flex flex-col gap-4 pb-6">
        {!currentUser || !companyData ? (
          <SkeletonCompany />
        ) : (
          <>
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Minha Empresa</h1>
                <p className="text-muted-foreground">Gerencie suas informações da empresa</p>
              </div>

              <div className="flex items-center gap-2">
                <Button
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
                />
              </div>
            </div>
            <CompanyData />

            <CompanyContact />

            <CompanySocialNetwork />

            <CompanyAddress />

            <CompanyPeerAndPayments />

            <CompanyOfficeHour />

            <CompanyWhatsAppConfig />

            <CompanyColors />
          </>
        )}
      </div>
    </CompanyFormContext.Provider>
  );
}
