import { IWorkDayDetail } from '@/store/useCompany/types';
import * as Yup from 'yup';

const validateCpfOrCnpj = (value: string) => {
  const cpfPattern = /^\d{3}\.\d{3}\.\d{3}-\d{2}$/; // Example CPF pattern
  const cnpjPattern = /^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/; // Example CNPJ pattern
  return cpfPattern.test(value) || cnpjPattern.test(value);
};

export const validationFormCompany = Yup.object({
  name: Yup.string().required('Informe o nome da empresa'),
  about: Yup.string().required('Informe uma breve descrição sobre a empresa'),
  document: Yup.string()
    .required('Informe o CPF ou CNPJ da empresa')
    .test('is-valid-cpf-or-cnpj', 'CPF ou CNPJ inválido', validateCpfOrCnpj),
  phone: Yup.string().required('Informe o telefone da empresa'),
  email: Yup.string().email('E-mail inválido').required('Informe o e-mail da empresa'),
  address: Yup.object({
    mapLink: Yup.string(),
    zipCode: Yup.string().required('Informe o CEP'),
    city: Yup.string().required('Informe a cidade'),
    neighborhood: Yup.string().required('Informe o bairro'),
    street: Yup.string().required('Informe a rua'),
    complement: Yup.string(),
    referencie: Yup.string(),
  }).required('Endereço é obrigatório'),
  colors: Yup.object({
    background: Yup.string().required('Campo obrigatório'),
    lines: Yup.string().required('Campo obrigatório'),
    fontTitle: Yup.string().required('Campo obrigatório'),
    fontText: Yup.string().required('Campo obrigatório'),
    primary: Yup.string().required('Campo obrigatório'),
    secondary: Yup.string().required('Campo obrigatório'),
    contrast1: Yup.string().required('Campo obrigatório'),
    contrast2: Yup.string().required('Campo obrigatório'),
  }).required('As cores da empresa são obrigatórias'),
  workDays: Yup.object({
    sunday: Yup.object({
      end: Yup.string().when('isOpen', {
        is: true,
        then: () => Yup.string().required('Informe a hora'),
      }),
      start: Yup.string().when('isOpen', {
        is: true,
        then: () => Yup.string().required('Informe a hora'),
      }),
      isOpen: Yup.boolean(),
    }).required(),
    monday: Yup.object({
      end: Yup.string().when('isOpen', {
        is: true,
        then: () => Yup.string().required('Informe a hora'),
      }),
      start: Yup.string().when('isOpen', {
        is: true,
        then: () => Yup.string().required('Informe a hora'),
      }),
      isOpen: Yup.boolean(),
    }).required(),
    tuesday: Yup.object({
      end: Yup.string().when('isOpen', {
        is: true,
        then: () => Yup.string().required('Informe a hora'),
      }),
      start: Yup.string().when('isOpen', {
        is: true,
        then: () => Yup.string().required('Informe a hora'),
      }),
      isOpen: Yup.boolean(),
    }).required(),
    wednesday: Yup.object({
      end: Yup.string().when('isOpen', {
        is: true,
        then: () => Yup.string().required('Informe a hora'),
      }),
      start: Yup.string().when('isOpen', {
        is: true,
        then: () => Yup.string().required('Informe a hora'),
      }),
      isOpen: Yup.boolean(),
    }).required(),
    thursday: Yup.object({
      end: Yup.string().when('isOpen', {
        is: true,
        then: () => Yup.string().required('Informe a hora'),
      }),
      start: Yup.string().when('isOpen', {
        is: true,
        then: () => Yup.string().required('Informe a hora'),
      }),
      isOpen: Yup.boolean(),
    }).required(),
    friday: Yup.object({
      end: Yup.string().when('isOpen', {
        is: true,
        then: () => Yup.string().required('Informe a hora'),
      }),
      start: Yup.string().when('isOpen', {
        is: true,
        then: () => Yup.string().required('Informe a hora'),
      }),
      isOpen: Yup.boolean(),
    }).required(),
    saturday: Yup.object({
      end: Yup.string().when('isOpen', {
        is: true,
        then: () => Yup.string().required('Informe a hora'),
      }),
      start: Yup.string().when('isOpen', {
        is: true,
        then: () => Yup.string().required('Informe a hora'),
      }),
      isOpen: Yup.boolean(),
    }).required(),
  })
    .test('check-hours', 'Hora de início não pode ser maior que hora de término', (workDays) => {
      const validateDay = (day: IWorkDayDetail) => {
        if (day.isOpen && day.start && day.end) {
          return day.start <= day.end;
        }
        return true;
      };

      return (
        validateDay(workDays.sunday as IWorkDayDetail) &&
        validateDay(workDays.monday as IWorkDayDetail) &&
        validateDay(workDays.tuesday as IWorkDayDetail) &&
        validateDay(workDays.wednesday as IWorkDayDetail) &&
        validateDay(workDays.thursday as IWorkDayDetail) &&
        validateDay(workDays.friday as IWorkDayDetail) &&
        validateDay(workDays.saturday as IWorkDayDetail)
      );
    })
    .required(),
  deliveryFee: Yup.array()
    .of(
      Yup.object({
        id: Yup.string().required('ID obrigatório'),
        name: Yup.string().required('Nome obrigatório'),
        value: Yup.number().required('Valor obrigatório').positive('O valor deve ser positivo'),
      }),
    )
    .required(),
  paymentMethods: Yup.array()
    .of(
      Yup.object({
        id: Yup.string().required('ID obrigatório'),
        name: Yup.string().required('Nome obrigatório'),
      }),
    )
    .required(),
}).required();
