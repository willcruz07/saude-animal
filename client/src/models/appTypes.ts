import { ForwardRefExoticComponent, RefAttributes } from 'react';

import {
  FieldConfig,
  FieldHelperProps,
  FieldInputProps,
  FieldMetaProps,
  FormikErrors,
  FormikState,
  FormikTouched,
} from 'formik';
import { LucideProps } from 'lucide-react';

export type TIconTypes = ForwardRefExoticComponent<Omit<LucideProps, 'ref'> & RefAttributes<SVGSVGElement>>;

export interface IFormikTypes<T = any> {
  formik: {
    initialValues: T;
    initialErrors: FormikErrors<unknown>;
    initialTouched: FormikTouched<unknown>;
    initialStatus: any;
    handleBlur: {
      (e: React.FocusEvent<any, Element>): void;
      <T = any>(fieldOrEvent: T): T extends string ? (e: any) => void : void;
    };
    handleChange: {
      (e: React.ChangeEvent<any>): void;
      <T_1 = string | React.ChangeEvent<any>>(
        field: T_1,
      ): T_1 extends React.ChangeEvent<any> ? void : (e: string | React.ChangeEvent<any>) => void;
    };
    handleReset: (e: any) => void;
    handleSubmit: (e?: React.FormEvent<HTMLFormElement>) => void;
    resetForm: (nextState?: Partial<FormikState<T>>) => void;
    setErrors: (errors: FormikErrors<T>) => void;
    setFormikState: (stateOrCb: FormikState<T> | ((state: FormikState<T>) => FormikState<T>)) => void;
    setFieldTouched: (
      field: string,
      touched?: boolean,
      shouldValidate?: boolean,
    ) => Promise<FormikErrors<T>> | Promise<void>;
    setFieldValue: (field: string, value: any, shouldValidate?: boolean) => Promise<FormikErrors<T>> | Promise<void>;
    setFieldError: (field: string, value: string | undefined) => void;
    setStatus: (status: any) => void;
    setSubmitting: (isSubmitting: boolean) => void;
    setTouched: (touched: FormikTouched<T>, shouldValidate?: boolean) => Promise<FormikErrors<T>> | Promise<void>;
    setT: (T: React.SetStateAction<T>, shouldValidate?: boolean) => Promise<FormikErrors<T>> | Promise<void>;
    submitForm: () => Promise<any>;
    validateForm: (T?: T) => Promise<FormikErrors<T>>;
    validateField: (name: string) => Promise<void> | Promise<string | undefined>;
    isValid: boolean;
    dirty: boolean;
    unregisterField: (name: string) => void;
    registerField: (name: string, { validate }: any) => void;
    getFieldProps: (nameOrOptions: string | FieldConfig<any>) => FieldInputProps<any>;
    getFieldMeta: (name: string) => FieldMetaProps<any>;
    getFieldHelpers: (name: string) => FieldHelperProps<any>;
    validateOnBlur: boolean;
    validateOnChange: boolean;
    validateOnMount: boolean;
    values: T;
    errors: FormikErrors<T>;
    touched: FormikTouched<T>;
    isSubmitting: boolean;
    isValidating: boolean;
    status?: any;
    submitCount: number;
  };
}

export interface IAddress {
  zipCode: string;
  city: string;
  neighborhood: string;
  street: string;
  complement: string;
  referencie: string;
  latitude?: number;
  longitude?: number;
}
