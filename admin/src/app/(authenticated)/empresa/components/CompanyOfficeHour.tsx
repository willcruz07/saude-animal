import { CardContainer } from '@/components/CardContainer';
import { Checkbox } from '@/components/Checkbox';
import { Input } from '@/components/Input';

import { formattedInputTime } from '@/lib/utils';

import { useCompanyForm } from '@/hook/useCompanyForm';

export function CompanyOfficeHour() {
  const { formik } = useCompanyForm();

  return (
    <CardContainer className="grid gap-4 gap-y-6 p-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7">
      <h1 className="mb-4 font-semibold text-slate-600 sm:col-span-2 md:col-span-4 lg:col-span-7">
        Horário de funcionamento
      </h1>

      <div className="flex flex-col gap-3">
        <div className="mb-2 flex items-start justify-between">
          <h3 className="text-sm font-semibold text-slate-500">Domingo</h3>
          <Checkbox
            id="sunday"
            value={formik.values.workDays?.sunday.isOpen}
            onChange={(value) => formik.setFieldValue('workDays.sunday.isOpen', value)}
          />
        </div>

        <Input
          disabled={!formik.values.workDays?.sunday.isOpen}
          label="Abre as:"
          type="tel"
          placeholder="00:00"
          maxLength={5}
          value={formattedInputTime(formik.values.workDays?.sunday?.start ?? '')}
          onChange={(value) => formik.setFieldValue('workDays.sunday.start', value)}
          onError={(formik.errors.workDays as any)?.sunday?.start}
        />
        <Input
          disabled={!formik.values.workDays?.sunday?.isOpen}
          label="Fecha as:"
          type="tel"
          placeholder="00:00"
          maxLength={5}
          value={formattedInputTime(formik.values.workDays?.sunday?.end as any)}
          onChange={(value) => formik.setFieldValue('workDays.sunday.end', value)}
          onError={(formik.errors.workDays as any)?.sunday?.end}
        />
      </div>

      <div className="flex flex-col gap-3">
        <div className="mb-2 flex items-start justify-between">
          <h3 className="text-sm font-semibold text-slate-500">Segunda - Feira</h3>
          <Checkbox
            id="monday"
            value={formik.values.workDays?.monday?.isOpen}
            onChange={(value) => formik.setFieldValue('workDays.monday.isOpen', value)}
          />
        </div>

        <Input
          disabled={!formik.values.workDays?.monday.isOpen}
          label="Abre as:"
          type="tel"
          placeholder="00:00"
          maxLength={5}
          value={formattedInputTime(formik.values?.workDays?.monday.start ?? '')}
          onChange={(value) => formik.setFieldValue('workDays.monday.start', value)}
          onError={(formik.errors.workDays as any)?.monday?.start}
        />
        <Input
          disabled={!formik.values.workDays?.monday.isOpen}
          label="Fecha as:"
          type="tel"
          placeholder="00:00"
          maxLength={5}
          value={formattedInputTime(formik.values.workDays?.monday.end as any)}
          onChange={(value) => formik.setFieldValue('workDays.monday.end', value)}
          onError={(formik.errors.workDays as any)?.monday?.end}
        />
      </div>

      <div className="flex flex-col gap-3">
        <div className="mb-2 flex items-start justify-between">
          <h3 className="text-sm font-semibold text-slate-500">Terça - Feira</h3>
          <Checkbox
            id="tuesday"
            value={formik.values.workDays?.tuesday.isOpen}
            onChange={(value) => formik.setFieldValue('workDays.tuesday.isOpen', value)}
          />
        </div>

        <Input
          disabled={!formik.values.workDays?.tuesday.isOpen}
          label="Abre as:"
          type="tel"
          placeholder="00:00"
          maxLength={5}
          value={formattedInputTime(formik.values.workDays?.tuesday.start ?? '')}
          onChange={(value) => formik.setFieldValue('workDays.tuesday.start', value)}
          onError={(formik.errors.workDays as any)?.tuesday?.start}
        />
        <Input
          disabled={!formik.values.workDays?.tuesday.isOpen}
          label="Fecha as:"
          type="tel"
          placeholder="00:00"
          maxLength={5}
          value={formattedInputTime(formik.values.workDays?.tuesday.end as any)}
          onChange={(value) => formik.setFieldValue('workDays.tuesday.end', value)}
          onError={(formik.errors.workDays as any)?.tuesday?.end}
        />
      </div>

      <div className="flex flex-col gap-3">
        <div className="mb-2 flex items-start justify-between">
          <h3 className="text-sm font-semibold text-slate-500">Quarta - Feira</h3>
          <Checkbox
            id="wednesday"
            value={formik.values.workDays?.wednesday.isOpen}
            onChange={(value) => formik.setFieldValue('workDays.wednesday.isOpen', value)}
          />
        </div>

        <Input
          disabled={!formik.values.workDays?.wednesday.isOpen}
          label="Abre as:"
          type="tel"
          placeholder="00:00"
          maxLength={5}
          value={formattedInputTime(formik.values.workDays?.wednesday.start ?? '')}
          onChange={(value) => formik.setFieldValue('workDays.wednesday.start', value)}
          onError={(formik.errors.workDays as any)?.wednesday?.start}
        />
        <Input
          disabled={!formik.values.workDays?.wednesday.isOpen}
          label="Fecha as:"
          type="tel"
          placeholder="00:00"
          maxLength={5}
          value={formattedInputTime(formik.values.workDays?.wednesday.end as any)}
          onChange={(value) => formik.setFieldValue('workDays.wednesday.end', value)}
          onError={(formik.errors.workDays as any)?.wednesday?.end}
        />
      </div>

      <div className="flex flex-col gap-3">
        <div className="mb-2 flex items-start justify-between">
          <h3 className="text-sm font-semibold text-slate-500">Quinta - Feira</h3>
          <Checkbox
            id="thursday"
            value={formik.values.workDays?.thursday.isOpen}
            onChange={(value) => formik.setFieldValue('workDays.thursday.isOpen', value)}
          />
        </div>

        <Input
          disabled={!formik.values.workDays?.thursday.isOpen}
          label="Abre as:"
          type="tel"
          placeholder="00:00"
          maxLength={5}
          value={formattedInputTime(formik.values.workDays?.thursday.start ?? '')}
          onChange={(value) => formik.setFieldValue('workDays.thursday.start', value)}
          onError={(formik.errors.workDays as any)?.thursday?.start}
        />
        <Input
          disabled={!formik.values.workDays?.thursday.isOpen}
          label="Fecha as:"
          type="tel"
          placeholder="00:00"
          maxLength={5}
          value={formattedInputTime(formik.values.workDays?.thursday.end as any)}
          onChange={(value) => formik.setFieldValue('workDays.thursday.end', value)}
          onError={(formik.errors.workDays as any)?.thursday?.end}
        />
      </div>

      <div className="flex flex-col gap-3">
        <div className="mb-2 flex items-start justify-between">
          <h3 className="text-sm font-semibold text-slate-500">Sexta - Feira</h3>
          <Checkbox
            id="friday"
            value={formik.values.workDays?.friday.isOpen}
            onChange={(value) => formik.setFieldValue('workDays.friday.isOpen', value)}
          />
        </div>

        <Input
          disabled={!formik.values.workDays?.friday.isOpen}
          label="Abre as:"
          type="tel"
          placeholder="00:00"
          maxLength={5}
          value={formattedInputTime(formik.values.workDays?.friday.start ?? '')}
          onChange={(value) => formik.setFieldValue('workDays.friday.start', value)}
          onError={(formik.errors.workDays as any)?.friday?.start}
        />
        <Input
          disabled={!formik.values.workDays?.friday.isOpen}
          label="Fecha as:"
          type="tel"
          placeholder="00:00"
          maxLength={5}
          value={formattedInputTime(formik.values.workDays?.friday.end as any)}
          onChange={(value) => formik.setFieldValue('workDays.friday.end', value)}
          onError={(formik.errors.workDays as any)?.friday?.end}
        />
      </div>

      <div className="flex flex-col gap-3">
        <div className="mb-2 flex items-start justify-between">
          <h3 className="text-sm font-semibold text-slate-500">Sábado</h3>
          <Checkbox
            id="saturday"
            value={formik.values.workDays?.saturday.isOpen}
            onChange={(value) => formik.setFieldValue('workDays.saturday.isOpen', value)}
          />
        </div>

        <Input
          disabled={!formik.values.workDays?.saturday.isOpen}
          label="Abre as:"
          type="tel"
          placeholder="00:00"
          maxLength={5}
          value={formattedInputTime(formik.values.workDays?.saturday.start ?? '')}
          onChange={(value) => formik.setFieldValue('workDays.saturday.start', value)}
          onError={(formik.errors.workDays as any)?.saturday?.start}
        />
        <Input
          disabled={!formik.values.workDays?.saturday.isOpen}
          label="Fecha as:"
          type="tel"
          placeholder="00:00"
          maxLength={5}
          value={formattedInputTime(formik.values.workDays?.saturday.end as any)}
          onChange={(value) => formik.setFieldValue('workDays.saturday.end', value)}
          onError={(formik.errors.workDays as any)?.saturday?.end}
        />
      </div>
    </CardContainer>
  );
}
