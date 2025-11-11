import * as Yup from 'yup';

export const patientSchema = Yup.object().shape({
  name: Yup.string().required('Informe o nome'),
  phone: Yup.string().required('Informe o telefone celular'),
  email: Yup.string().email('E-mail inválido'),
  gender: Yup.string().required('Selecione o genero'),
});

export interface IPatientForm {
  name: string;
  phone: string;
  email: string;
  gender: string;
}
