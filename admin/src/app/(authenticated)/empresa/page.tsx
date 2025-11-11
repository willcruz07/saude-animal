/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect } from 'react';

import { useMessages } from '@/hook/useMessages';
import { useAuth } from '@/store/useAuth';
import { useCompany } from '@/store/useCompany';
import { companyModel, ICompany } from '@/store/useCompany/types';
import { useFormik } from 'formik';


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

  // return (
  //   <div className="mt-6 flex flex-col gap-4 pb-6">
  //     <SkeletonCompany />
  //   </div>
  // );

  return (
  null
  );
}
