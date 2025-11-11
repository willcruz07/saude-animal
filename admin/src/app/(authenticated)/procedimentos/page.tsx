"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/Button";
import { CardContainer } from "@/components/CardContainer";
import { DataTable } from "@/components/DataTable";
import { Input } from "@/components/Input";
import { Tooltip } from "@/components/Tooltip";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

import { Trash2, NotebookPen, ClipboardList } from "lucide-react";

import * as Yup from "yup";
import { Formik } from "formik";

type ProcedureType = "bath" | "grooming" | "consultation" | "surgery";
type Procedure = {
  id: string;
  type: ProcedureType;
  name: string;
  description?: string;
  estimatedDurationMin?: number;
  costBRL: number;
};

function typeLabel(type: ProcedureType): string {
  switch (type) {
    case "bath":
      return "Banho";
    case "grooming":
      return "Tosa";
    case "consultation":
      return "Consulta";
    case "surgery":
      return "Cirurgia";
  }
}

function seedProcedures(): Procedure[] {
  return [
    { id: "pr1", type: "bath", name: "Banho padrão", description: "Banho com produtos neutros", estimatedDurationMin: 45, costBRL: 60 },
    { id: "pr2", type: "grooming", name: "Tosa higiênica", description: "Tosa básica e limpeza", estimatedDurationMin: 40, costBRL: 75 },
    { id: "pr3", type: "consultation", name: "Consulta clínica", description: "Avaliação geral com o veterinário", estimatedDurationMin: 30, costBRL: 120 },
    { id: "pr4", type: "surgery", name: "Cirurgia simples", description: "Procedimento cirúrgico de baixa complexidade", estimatedDurationMin: 90, costBRL: 850 },
  ];
}

const columns = [
  { accessorKey: "name", header: "Procedimento", cell: ({ row }: any) => <span>{row?.original?.name}</span> },
  { accessorKey: "type", header: "Tipo", cell: ({ row }: any) => <span>{typeLabel(row?.original?.type)}</span> },
  { accessorKey: "description", header: "Descrição", cell: ({ row }: any) => <span>{row?.original?.description ?? "-"}</span> },
  { accessorKey: "estimatedDurationMin", header: "Duração (min)", cell: ({ row }: any) => <span>{row?.original?.estimatedDurationMin ?? "-"}</span> },
  {
    accessorKey: "costBRL",
    header: "Valor",
    cell: ({ row }: any) => (
      <span>
        {typeof row?.original?.costBRL === "number"
          ? new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(row?.original?.costBRL)
          : "-"}
      </span>
    ),
  },
];

const schema = Yup.object().shape({
  name: Yup.string().required("Informe o nome do procedimento"),
  type: Yup.mixed<ProcedureType>().oneOf(["bath", "grooming", "consultation", "surgery"]).required("Informe o tipo"),
  description: Yup.string().optional(),
  estimatedDurationMin: Yup.number().optional(),
  costBRL: Yup.number().required("Informe o valor"),
});

export default function ProcedimentosPage() {
  const [procedures, setProcedures] = useState<Procedure[]>(() => seedProcedures());

  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<{ isVisible: boolean; data?: Procedure }>({ isVisible: false });

  const filteredProcedures = useMemo(
    () =>
      procedures.filter((pr) => {
        const needle = search.toLowerCase();
        return (
          pr.name.toLowerCase().includes(needle) ||
          (pr.description ?? "").toLowerCase().includes(needle) ||
          typeLabel(pr.type).toLowerCase().includes(needle)
        );
      }),
    [procedures, search]
  );

  const handleDelete = (pr: Procedure) => {
    if (typeof window !== "undefined") {
      const ok = window.confirm(`Deseja realmente deletar o procedimento ${pr.name}?`);
      if (!ok) return;
    }
    setProcedures((prev) => prev.filter((p) => p.id !== pr.id));
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Procedimentos</h1>
          <p className="text-muted-foreground">Gerencie os procedimentos da clínica</p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            lefIcon={<ClipboardList className="mr-2 size-5" />}
            className="mb-2 h-11"
            label="Cadastrar"
            onClick={() => setModal((pS) => ({ ...pS, isVisible: true, data: undefined }))}
          />
        </div>
      </div>

      <div className="mt-6 h-full w-full">
        <CardContainer className="flex flex-col">
          <div className="flex items-end justify-between p-4">
            <div className="flex items-end gap-4">
              <Input className="min-w-80" value={search} onChange={setSearch} label="Pesquisar:" placeholder="Pesquisar..." />
            </div>
          </div>

          <DataTable
            data={filteredProcedures}
            columns={columns as any}
            pagination
            onAction={(row) => {
              const pr = row as Procedure;
              return (
                <div className="flex gap-4">
                  <Tooltip label="Excluir">
                    <Trash2 onClick={() => handleDelete(pr)} className="size-5 cursor-pointer text-slate-500" />
                  </Tooltip>

                  <Tooltip label="Editar">
                    <NotebookPen onClick={() => setModal((pS) => ({ ...pS, isVisible: true, data: pr }))} className="size-5 cursor-pointer text-slate-500" />
                  </Tooltip>
                </div>
              );
            }}
          />
        </CardContainer>
      </div>

      <Dialog open={modal.isVisible} onOpenChange={(v) => setModal((pS) => ({ ...pS, isVisible: v }))}>
        <DialogContent className="sm:max-w-[560px]">
          <DialogHeader>
            <DialogTitle>{modal?.data ? "Editar Procedimento" : "Cadastrar Procedimento"}</DialogTitle>
          </DialogHeader>

          <Formik
            initialValues={{
              id: modal?.data?.id ?? "",
              name: modal?.data?.name ?? "",
              type: modal?.data?.type ?? "bath",
              description: modal?.data?.description ?? "",
              estimatedDurationMin: modal?.data?.estimatedDurationMin ?? undefined,
              costBRL: modal?.data?.costBRL ?? 0,
            } as Procedure}
            validationSchema={schema}
            onSubmit={async (values, { setSubmitting }) => {
              setProcedures((prev) => {
                const exists = prev.some((p) => p.id === values.id && values.id);
                if (exists) {
                  return prev.map((p) => (p.id === values.id ? { ...p, ...values } : p));
                }
                const newId = `pr${Math.max(0, ...prev.map((p) => parseInt(p.id.replace(/\D/g, "") || "0"))) + 1}`;
                return [...prev, { ...values, id: values.id || newId }];
              });
              setSubmitting(false);
              setModal((pS) => ({ ...pS, isVisible: false, data: undefined }));
            }}
          >
            {({ values, errors, touched, handleChange, handleSubmit, isSubmitting }) => (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <Label>Procedimento</Label>
                  <input
                    name="name"
                    value={values.name}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                  {touched.name && errors.name && <span className="text-xs text-red-500">{errors.name as string}</span>}
                </div>
                <div>
                  <Label>Tipo</Label>
                  <select
                    name="type"
                    value={values.type}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="bath">Banho</option>
                    <option value="grooming">Tosa</option>
                    <option value="consultation">Consulta</option>
                    <option value="surgery">Cirurgia</option>
                  </select>
                  {touched.type && errors.type && <span className="text-xs text-red-500">{errors.type as string}</span>}
                </div>
                <div>
                  <Label>Descrição</Label>
                  <input
                    name="description"
                    value={values.description ?? ""}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Duração (min)</Label>
                    <input
                      type="number"
                      name="estimatedDurationMin"
                      value={values.estimatedDurationMin ?? ""}
                      onChange={handleChange}
                      className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <Label>Valor (R$)</Label>
                    <input
                      type="number"
                      step="0.01"
                      name="costBRL"
                      value={values.costBRL}
                      onChange={handleChange}
                      className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-end gap-2">
                  <Button variant="outline" label="Cancelar" onClick={() => setModal({ isVisible: false })} />
                  <Button type="submit" label={isSubmitting ? "Salvando..." : "Salvar"} />
                </div>
              </form>
            )}
          </Formik>
        </DialogContent>
      </Dialog>
    </>
  );
}