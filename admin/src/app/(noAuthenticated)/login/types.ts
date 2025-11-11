import * as Yup from 'yup';

export const validationSignInForm = Yup.object({
  email: Yup.string().email('Email inválido').required('Informe o email'),
  password: Yup.string().required('Informe a senha'),
});
