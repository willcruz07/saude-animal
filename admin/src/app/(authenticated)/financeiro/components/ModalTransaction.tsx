'use client';

import React from 'react';

import { CurrencyInput } from '@/components/CurrencyInput';
import { DatePicker } from '@/components/DatePicker';
import { TextArea } from '@/components/TextArea';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

import { useFinancial } from '@/store/useFinancial';
import { TTransactionType, TTransactionCategory } from '@/store/useFinancial/types';
import { Timestamp } from 'firebase/firestore';
import { useFormik } from 'formik';
import * as yup from 'yup';

interface IModalTransactionProps {
  isOpen: boolean;
  onClose: () => void;
  editData?: {
    id: string;
    type: TTransactionType;
    category: TTransactionCategory;
    amount: number;
    description: string;
    date: Date;
  } | null;
}

const validationSchema = yup.object({
  type: yup.string().required('Tipo é obrigatório'),
  category: yup.string().required('Categoria é obrigatória'),
  amount: yup.number().min(0.01, 'Valor deve ser maior que zero').required('Valor é obrigatório'),
  description: yup.string().required('Descrição é obrigatória'),
  date: yup.date().required('Data é obrigatória'),
});

export function ModalTransaction({ isOpen, onClose, editData }: IModalTransactionProps) {
  const { setTransaction, updateTransaction, loading } = useFinancial();

  const formik = useFormik({
    initialValues: {
      type: editData?.type || ('INCOME' as TTransactionType),
      category: editData?.category || ('MANUAL' as TTransactionCategory),
      amount: editData?.amount || 0,
      description: editData?.description || '',
      date: editData?.date ? new Date(editData.date) : new Date(),
    },
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {
        const transactionData = {
          type: values.type,
          category: values.category,
          amount: values.amount,
          description: values.description,
          date: Timestamp.fromDate(values.date),
        };

        if (editData?.id) {
          await updateTransaction(editData.id, transactionData);
        } else {
          await setTransaction(transactionData);
        }

        onClose();
        formik.resetForm();
      } catch (error) {
        console.error('Erro ao salvar transação:', error);
      }
    },
  });

  const handleClose = () => {
    onClose();
    formik.resetForm();
  };

  const typeOptions = [
    { value: 'INCOME', label: 'Entrada' },
    { value: 'EXPENSE', label: 'Saída' },
  ];

  const categoryOptions = [
    { value: 'MANUAL', label: 'Manual' },
    { value: 'EXPENSE', label: 'Gasto' },
    { value: 'OTHER', label: 'Outros' },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{editData ? 'Editar Transação' : 'Nova Transação'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={formik.handleSubmit} className="space-y-4">
          {/* Tipo */}
          <div className="space-y-2">
            <Label htmlFor="type">Tipo *</Label>
            <Select value={formik.values.type} onValueChange={(value) => formik.setFieldValue('type', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                {typeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {formik.touched.type && formik.errors.type && <p className="text-sm text-red-500">{formik.errors.type}</p>}
          </div>

          {/* Categoria */}
          <div className="space-y-2">
            <Label htmlFor="category">Categoria *</Label>
            <Select value={formik.values.category} onValueChange={(value) => formik.setFieldValue('category', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione a categoria" />
              </SelectTrigger>
              <SelectContent>
                {categoryOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {formik.touched.category && formik.errors.category && (
              <p className="text-sm text-red-500">{formik.errors.category}</p>
            )}
          </div>

          {/* Valor */}
          <CurrencyInput
            label="Valor *"
            value={formik.values.amount}
            onChange={(value) => formik.setFieldValue('amount', value)}
            placeholder="R$ 0,00"
            onError={formik.touched.amount && formik.errors.amount ? formik.errors.amount : undefined}
          />

          {/* Data */}
          <DatePicker
            label="Data *"
            value={formik.values.date}
            onChange={(value) => formik.setFieldValue('date', value || new Date())}
            onError={formik.touched.date && formik.errors.date ? (formik.errors.date as string) : undefined}
            placeholder="Selecione a data da transação"
          />

          {/* Descrição */}
          <TextArea
            label="Descrição *"
            value={formik.values.description}
            onChange={(value) => formik.setFieldValue('description', value)}
            placeholder="Descreva a transação..."
            onError={
              formik.touched.description && formik.errors.description
                ? (formik.errors.description as string)
                : undefined
            }
          />

          {/* Botões */}
          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={loading.setTransaction || loading.updateTransaction}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading.setTransaction || loading.updateTransaction}>
              {loading.setTransaction || loading.updateTransaction ? 'Salvando...' : editData ? 'Atualizar' : 'Salvar'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
