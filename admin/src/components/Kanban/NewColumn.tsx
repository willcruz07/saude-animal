import { useCallback, useEffect } from 'react';

import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { AlertDialog, AlertDialogContent, AlertDialogFooter, AlertDialogTitle } from '@/components/ui/alert-dialog';

import { useOrders } from '@/store/useOrders';
import { useFormik } from 'formik';
import { CircleX } from 'lucide-react';

interface IProps {
  onClose(): void;
  isVisible: boolean;
}

export function NewColumn({ onClose, isVisible }: IProps) {
  const { addColumn } = useOrders();

  const formik = useFormik({
    initialValues: {
      name: '',
    },
    onSubmit: (data) => handleSubmit(data.name),
  });

  useEffect(() => {
    if (isVisible) {
      formik.setValues({
        name: '',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isVisible]);

  const handleSubmit = useCallback(
    (columnName: string) => {
      addColumn({ title: columnName });
      onClose();
    },
    [addColumn]
  );

  return (
    <AlertDialog onOpenChange={() => onClose()} open={isVisible}>
      <AlertDialogContent className="flex max-w-96 flex-col">
        <div className="mb-6 flex justify-between">
          <AlertDialogTitle className="text-md text-slate-600">Nova coluna</AlertDialogTitle>

          <CircleX onClick={() => onClose()} className="size-5 text-slate-700 hover:cursor-pointer" />
        </div>

        <div className="flex flex-col gap-2 py-2">
          <Input label="Nome:" value={formik.values.name} onChange={formik.handleChange('name')} />
        </div>
        <AlertDialogFooter>
          <Button className="flex-1" label={'Salvar'} onClick={() => formik.handleSubmit()} />
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
