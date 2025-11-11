import { IPatient } from '@/store/usePatients/types';
import * as Yup from 'yup';

export interface ISchedulingProps {
  patient: IPatient | null;
  date: Date;
  status: 'Pendente' | 'Agendado' | 'Confirmado' | 'Realizado';
  observation: string;
}

export const formSchema = Yup.object().shape({
  title: Yup.array().of(Yup.string().required('Selecione um exame')).min(1, 'Selecione um exame'),
  description: Yup.string().required('Informe a descrição'),
  patient: Yup.string(),
  unity: Yup.string().required('Selecione a unidade'),
  status: Yup.string().required('Selecione o status'),
  start: Yup.date().required('Selecione a data de inicio'),
  end: Yup.date().required('Selecione a data fim').min(Yup.ref('start'), 'A data final não pode ser menor'),
});
