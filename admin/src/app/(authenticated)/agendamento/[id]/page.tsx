'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import { BackButton } from '@/components/BackButton';
import { Button } from '@/components/Button';
import { CalendarEvent } from '@/components/FullCalendar';
import { Input } from '@/components/Input';
import { MultiSelect } from '@/components/MultiSelect';
import { Select } from '@/components/Select';
// import { TextArea } from '@/components/TextArea';
import { SelectDateTimer } from '@/components/SelectDateTimer';
import { SelectSearch } from '@/components/SelectSearch';
import { TextArea } from '@/components/TextArea';
import { Card } from '@/components/ui/card';

import { dbFirestore } from '@/services/firebase/client-settings';
import { Scheduling } from '@/services/firebase/firestore';

import { formatFirebaseDateToDate } from '@/lib/utils';

import { useNavigation } from '@/hook/useNavigation';
import { IPatient } from '@/store/usePatients/types';
import { Separator } from '@radix-ui/react-dropdown-menu';
import { addHours } from 'date-fns';
import dayjs from 'dayjs';
import { collection, doc, onSnapshot, orderBy, query } from 'firebase/firestore';
import { useFormik } from 'formik';
import { Save, CircleX } from 'lucide-react';

import { formSchema } from '../types';

export interface ISchedulingDataProps
  extends Pick<
    CalendarEvent,
    'description' | 'end' | 'observation' | 'patient' | 'start' | 'status' | 'title' | 'id'
  > {}

interface IProps {
  params: {
    id: string;
  };
}

export default function ScheduleEdit({ params }: IProps) {
  const { id: scheduleId } = params;

  const { goBack } = useNavigation();

  const [patient, setPatient] = useState<Array<IPatient>>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = query(collection(dbFirestore, 'patient'), orderBy('name', 'asc'));

    const patientList = onSnapshot(q, (querySnapShot) => {
      setPatient([]);
      const patientDocs: Array<IPatient> = [];

      querySnapShot.forEach((doc) => {
        const patient = doc.data() as IPatient;
        patientDocs.push({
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
      title: '',
      description: '',
      observation: '',
      patient: '',
      unity: '',
      status: '',
    },
    validationSchema: formSchema,
    onSubmit: (v) => handleFormSubmit(v),
  });

  useEffect(() => {
    if (scheduleId == 'new') return;

    const patientList = onSnapshot(doc(dbFirestore, 'schedule', scheduleId), (querySnapShot) => {
      const data = querySnapShot.data() as any;
      formik.setValues({
        title: data.title.split(',') as any,
        description: data?.description ?? '',
        end: formatFirebaseDateToDate(data.end),
        observation: data?.observation ?? '',
        patient: data.patient?.id ?? '',
        unity: data?.unity ?? '',
        start: formatFirebaseDateToDate(data.start),
        status: data?.status ?? '',
      });
    });

    return () => patientList();
  }, []);

  const handleFormSubmit = useCallback(
    async (data: any) => {
      const patientSelected = patient.find((p) => p.id == (data?.patient ?? ''));
      setLoading(true);
      await (
        scheduleId == 'new'
          ? Scheduling.CREATE({
              ...data,
              title: data.title.join(', '),
              patient: patientSelected ?? null,
            })
          : Scheduling.UPDATE({
              ...data,
              id: data.id,
              title: data.title.join(', '),
              patient: patientSelected ?? null,
            })
      )
        .then(() => {
          goBack();
        })
        .finally(() => {
          setLoading(false);
        });
    },
    [goBack, patient],
  );

  return (
    <div className="h-full">
      <BackButton title="Voltar" />
      <Card style={{ height: 'calc(100% - 4rem)', overflowX: 'auto' }} className="justify-between p-4">
        <div className="flex h-full w-full flex-col items-center justify-between">
          <form onSubmit={formik.handleSubmit} className="mt-4 grid w-[48rem] grid-cols-2 gap-4">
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
          </form>

          <div className="flex w-full justify-end gap-4 border-t-2 border-slate-200 p-4">
            <Button
              disabled={loading}
              className="w-56 border-nort-primary"
              variant="outline"
              type="button"
              label="Cancelar"
              lefIcon={<CircleX className="mr-3" />}
              onClick={() => goBack()}
            />
            <Button
              isLoading={loading}
              variant="primary"
              className="w-56 bg-nort-primary hover:bg-nort-primary hover:brightness-90"
              type="submit"
              label="Salvar"
              lefIcon={<Save className="mr-3" />}
              onClick={() => formik.handleSubmit()}
            />
          </div>
        </div>
      </Card>
    </div>
  );
}
