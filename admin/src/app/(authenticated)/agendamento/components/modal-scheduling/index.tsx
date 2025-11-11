import { useCallback, useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/Button';
import { CalendarEvent } from '@/components/FullCalendar';
import { Input } from '@/components/Input';
import { MultiSelect } from '@/components/MultiSelect';
import { Select } from '@/components/Select';
import { SelectDateTimer } from '@/components/SelectDateTimer';
import { SelectSearch } from '@/components/SelectSearch';
import { TextArea } from '@/components/TextArea';
import { Dialog, DialogContent, DialogFooter, DialogTitle } from '@/components/ui/dialog';

import { dbFirestore } from '@/services/firebase/client-settings';
import { Scheduling } from '@/services/firebase/firestore';

import { formatFirebaseDateToDate } from '@/lib/utils';

import { ModalPatient } from '@/app/(authenticated)/exames/components/ModalPatientExam';
import { IPatient } from '@/store/usePatients/types';
import { Separator } from '@radix-ui/react-dropdown-menu';
import { addHours } from 'date-fns';
import dayjs from 'dayjs';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { useFormik } from 'formik';
import { CircleX, Save } from 'lucide-react';

import { formSchema } from '../../types';

export interface ISchedulingDataProps
  extends Pick<
    CalendarEvent,
    'description' | 'end' | 'observation' | 'patient' | 'start' | 'status' | 'title' | 'id' | 'unity'
  > {}

interface IProps {
  onClose(): void;
  isVisible: boolean;
  data?: ISchedulingDataProps;
}

export function ModalScheduling({ isVisible, onClose, data }: IProps) {
  const [patient, setPatient] = useState<Array<IPatient>>([]);
  const [loading, setLoading] = useState(false);
  const [modalPatient, setModalPatient] = useState<{ isVisible: boolean; data?: IPatient; orderId?: string }>({
    isVisible: false,
  });

  useEffect(() => {
    const q = query(collection(dbFirestore, 'patient'), orderBy('name', 'asc'));

    const patientList = onSnapshot(q, (querySnapShot) => {
      setPatient([]);
      const patientDocs: Array<IPatient> = [];

      querySnapShot.forEach((doc) => {
        const patient = doc.data() as IPatient;
        patientDocs.push({
          isChild: false,
          responsible: '',
          id: doc.id,
          name: patient.name,
          phone: patient.phone,
          sex: patient.sex,
          linkAttachment: patient.linkAttachment ?? '',
          email: patient.email ?? '',
          updatedAt: formatFirebaseDateToDate(patient.updatedAt),
        });
      });

      setPatient(patientDocs);
    });

    return () => patientList();
  }, []);

  const optPatients = useMemo(() => {
    return patient?.map((p) => ({
      label: p.name,
      value: p.id,
    }));
  }, [patient]);

  const formik = useFormik({
    initialValues: {
      start: dayjs().toDate(),
      end: addHours(new Date(), 1),
      unity: '',
      title: '',
      description: '',
      observation: '',
      patient: '',
      status: '',
    },
    validationSchema: formSchema,
    onSubmit: (v) => handleSubmitForm(v),
  });

  useEffect(() => {
    if (isVisible) {
      if (!data) {
        formik.resetForm();
      } else {
        formik.setValues({
          unity: data?.unity ?? '',
          title: data?.title ? data.title.split(',') : ([] as any),
          description: data?.description ?? '',
          end: data.end,
          observation: data?.observation ?? '',
          patient: data.patient?.id ?? '',
          start: data.start,
          status: data?.status ?? '',
        });
      }
    }
  }, [isVisible]);

  const handleSubmitForm = useCallback(
    async (dataForm: any) => {
      const patientSelected = patient.find((p) => p.id == (dataForm?.patient ?? ''));

      setLoading(true);
      await (
        data?.id == 'new'
          ? Scheduling.CREATE({
              ...dataForm,
              title: dataForm.title.join(', '),
              patient: patientSelected ?? null,
            })
          : Scheduling.UPDATE({
              ...dataForm,
              id: data?.id ?? '',
              title: dataForm.title.join(', '),
              patient: patientSelected ?? null,
            })
      )
        .then(() => {
          console.log('entrou');
          onClose();
        })
        .catch((err) => {
          console.log(err);
        })
        .finally(() => {
          setLoading(false);
        });
    },
    [onClose, patient, data],
  );

  return (
    <>
      <Dialog onOpenChange={() => onClose()} open={isVisible}>
        <DialogContent className="min-w-[600px]">
          <div className="mb-2 flex justify-between">
            <DialogTitle className="text-md text-slate-600">Agendamento</DialogTitle>

            <CircleX onClick={() => onClose()} className="size-5 text-slate-700 hover:cursor-pointer" />
          </div>
          <form action="" onSubmit={() => formik.handleSubmit()} className="grid grid-cols-2 gap-4">
            <MultiSelect
              label="Exames"
              options={[
                {
                  label: 'Tomografia',
                  value: 'Tomografia',
                },
                {
                  label: 'Documentações Odontológicas',
                  value: 'Documentações Odontológicas',
                },
                {
                  label: 'Outros Serviços',
                  value: 'Outros Serviços',
                },
                {
                  label: 'Radiografia Extra-Orais',
                  value: 'Radiografia Extra-Orais',
                },
                {
                  label: 'Radiografia intra-orais',
                  value: 'Radiografia Intra-Orais',
                },
                {
                  label: 'Serviços Digitais',
                  value: 'Serviços Digitais',
                },
              ]}
              className="col-span-2"
              placeholder="Selecione o exame"
              setSelectedOptions={(e) => {
                formik.setFieldValue('title', e);
              }}
              selectedOptions={formik.values.title as any}
              onError={formik.errors.title}
            />

            <Input
              className="col-span-2"
              label="Descrição"
              placeholder="Informe a descrição"
              value={formik.values.description}
              onChange={formik.handleChange('description')}
              onError={formik.errors.description}
            />

            <Separator />

            <SelectSearch
              className="col-span-2"
              placeholder="Selecione o paciente"
              placeholderSearch="Pesquisar por nome"
              label="Paciente:"
              options={optPatients}
              onChange={(v) => formik.setFieldValue('patient', v)}
              value={formik.values.patient}
              onError={formik.errors.patient}
            />

            <Button
              onClick={() =>
                setModalPatient({
                  isVisible: true,
                  data: undefined,
                })
              }
              label="Cadastrar paciente"
              className="col-span-2 h-10"
              variant="outline"
            />

            <Select
              className="col-span-1"
              disabled={loading}
              label="Unidade:"
              options={[
                { label: 'Barra da tijuca', value: 'BARRA_DA_TIJUCA' },
                { label: 'Magé', value: 'MAGE' },
                { label: 'Teresopolis', value: 'TERESOPOLIS' },
              ]}
              value={formik.values.unity}
              onChange={formik.handleChange('unity')}
              onError={formik.errors.unity}
            />

            <Select
              className="col-span-1"
              label="Status:"
              placeholder="Ex. Agendado"
              value={formik.values.status}
              onChange={(v) => formik.setFieldValue('status', v)}
              options={[
                { label: 'Pendente', value: 'Pendente' },
                { label: 'Agendado', value: 'Agendado' },
                { label: 'Confirmado', value: 'Confirmado' },
                { label: 'Realizado', value: 'Realizado' },
              ]}
              onError={formik.errors.status}
            />

            <SelectDateTimer
              value={formik.values.start as any}
              onChange={(v) => formik.setFieldValue('start', v)}
              className="col-span-1"
              label="Inicio:"
            />
            <SelectDateTimer
              value={formik.values.end as any}
              onChange={(v) => formik.setFieldValue('end', v)}
              className="col-span-1"
              label="Fim:"
            />

            <Separator />

            <TextArea
              value={formik.values.observation}
              onChange={(v) => formik.setFieldValue('observation', v)}
              className="col-span-2"
              placeholder="Deseja informa alguma observação"
              label="Observação:"
            />

            <DialogFooter className="col-span-2 mt-4 flex items-center justify-center border-t-2 border-slate-100 pt-3 dark:border-slate-700">
              <Button
                disabled={loading}
                variant="outline"
                className="w-56 border-nort-primary"
                label={'Cancelar'}
                onClick={() => onClose()}
                lefIcon={<CircleX className="mr-3" />}
              />
              <Button
                isLoading={loading}
                variant="primary"
                className="w-56 bg-nort-primary hover:bg-nort-primary hover:brightness-90"
                type="button"
                label="Salvar"
                lefIcon={<Save className="mr-3" />}
                onClick={() => formik.handleSubmit()}
              />
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ModalPatient
        isVisible={modalPatient.isVisible}
        data={modalPatient?.data}
        orderId={modalPatient?.orderId}
        onClose={() => setModalPatient({ ...modalPatient, isVisible: false })}
      />
    </>
  );
}
