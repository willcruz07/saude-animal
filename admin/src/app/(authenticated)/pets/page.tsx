"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/Button";
import { CardContainer } from "@/components/CardContainer";
import { DataTable } from "@/components/DataTable";
import { Input } from "@/components/Input";
import { Tooltip } from "@/components/Tooltip";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

import { Trash2, NotebookPen, PawPrint } from "lucide-react";

import * as Yup from "yup";
import { Formik } from "formik";

type Pet = {
  id: string;
  name: string;
  species: "dog" | "cat" | "other";
  breed?: string;
  weightKg?: number;
  tutorName?: string;
};

function seedPets(): Pet[] {
  return [
    { id: "p1", name: "Rex", species: "dog", breed: "Labrador", weightKg: 28.5, tutorName: "Ana Paula Souza" },
    { id: "p2", name: "Mimi", species: "cat", breed: "Siamês", weightKg: 4.2, tutorName: "Carlos Henrique" },
    { id: "p3", name: "Thor", species: "dog", breed: "Pitbull", weightKg: 30.0, tutorName: "João Pedro Alves" },
    { id: "p4", name: "Lua", species: "cat", breed: "SRD", weightKg: 3.5, tutorName: "Mariana Lima" },
  ];
}

const columns = [
  { accessorKey: "name", header: "Nome", cell: ({ row }: any) => <span>{row?.original?.name}</span> },
  { accessorKey: "species", header: "Espécie", cell: ({ row }: any) => <span>{row?.original?.species}</span> },
  { accessorKey: "breed", header: "Raça", cell: ({ row }: any) => <span>{row?.original?.breed ?? "-"}</span> },
  { accessorKey: "weightKg", header: "Peso (kg)", cell: ({ row }: any) => <span>{row?.original?.weightKg ?? "-"}</span> },
  { accessorKey: "tutorName", header: "Tutor", cell: ({ row }: any) => <span>{row?.original?.tutorName ?? "-"}</span> },
];

const schema = Yup.object().shape({
  name: Yup.string().required("Informe o nome do pet"),
  species: Yup.mixed<Pet["species"]>().oneOf(["dog", "cat", "other"]).required("Informe a espécie"),
  breed: Yup.string().optional(),
  weightKg: Yup.number().optional(),
  tutorName: Yup.string().optional(),
});

export default function PetsPage() {
  const [pets, setPets] = useState<Pet[]>(() => seedPets());

  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<{ isVisible: boolean; data?: Pet }>({ isVisible: false });

  const filteredPets = useMemo(
    () =>
      pets.filter((pet) => {
        const needle = search.toLowerCase();
        return (
          pet.name.toLowerCase().includes(needle) ||
          (pet.tutorName ?? "").toLowerCase().includes(needle) ||
          (pet.breed ?? "").toLowerCase().includes(needle)
        );
      }),
    [pets, search]
  );

  const handleDelete = (pet: Pet) => {
    if (typeof window !== "undefined") {
      const ok = window.confirm(`Deseja realmente deletar o pet ${pet.name}?`);
      if (!ok) return;
    }
    setPets((prev) => prev.filter((p) => p.id !== pet.id));
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Pets</h1>
          <p className="text-muted-foreground">Gerencie os pets dos tutores</p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            lefIcon={<PawPrint className="mr-2 size-5" />}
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
              <Input
                className="min-w-80"
                value={search}
                onChange={setSearch}
                label="Pesquisar:"
                placeholder="Pesquisar..."
              />
            </div>
          </div>

          <DataTable
            data={filteredPets}
            columns={columns as any}
            pagination
            onAction={(row) => {
              return (
                <div className="flex gap-4">
                  <Tooltip label="Excluir">
                    <Trash2
                      onClick={() => {
                        handleDelete(row as any);
                      }}
                      className="size-5 cursor-pointer text-slate-500"
                    />
                  </Tooltip>

                  <Tooltip label="Editar">
                    <NotebookPen
                      onClick={() => setModal((pS) => ({ ...pS, isVisible: true, data: row as Pet }))}
                      className="size-5 cursor-pointer text-slate-500"
                    />
                  </Tooltip>
                </div>
              );
            }}
          />
        </CardContainer>
      </div>

      <Dialog open={modal.isVisible} onOpenChange={(v) => setModal((pS) => ({ ...pS, isVisible: v }))}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle>{modal?.data ? "Editar Pet" : "Cadastrar Pet"}</DialogTitle>
          </DialogHeader>

          <Formik
            initialValues={{
              id: modal?.data?.id ?? "",
              name: modal?.data?.name ?? "",
              species: modal?.data?.species ?? "dog",
              breed: modal?.data?.breed ?? "",
              weightKg: modal?.data?.weightKg ?? undefined,
              tutorName: modal?.data?.tutorName ?? "",
            } as Pet}
            validationSchema={schema}
            onSubmit={async (values, { setSubmitting }) => {
              setPets((prev) => {
                const exists = prev.some((p) => p.id === values.id && values.id);
                if (exists) {
                  return prev.map((p) => (p.id === values.id ? { ...p, ...values } : p));
                }
                const newId = `p${Math.max(0, ...prev.map((p) => parseInt(p.id.replace(/\D/g, "") || "0"))) + 1}`;
                return [...prev, { ...values, id: values.id || newId }];
              });
              setSubmitting(false);
              setModal((pS) => ({ ...pS, isVisible: false, data: undefined }));
            }}
          >
            {({ values, errors, touched, handleChange, handleSubmit, isSubmitting }) => (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <Label>Nome</Label>
                  <input
                    name="name"
                    value={values.name}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                  {touched.name && errors.name && (
                    <span className="text-xs text-red-500">{errors.name as string}</span>
                  )}
                </div>
                <div>
                  <Label>Espécie</Label>
                  <select
                    name="species"
                    value={values.species}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="dog">Cachorro</option>
                    <option value="cat">Gato</option>
                    <option value="other">Outro</option>
                  </select>
                  {touched.species && errors.species && (
                    <span className="text-xs text-red-500">{errors.species as string}</span>
                  )}
                </div>
                <div>
                  <Label>Raça</Label>
                  <input
                    name="breed"
                    value={values.breed ?? ""}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <Label>Peso (kg)</Label>
                  <input
                    type="number"
                    step="0.1"
                    name="weightKg"
                    value={values.weightKg ?? ""}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <Label>Tutor</Label>
                  <input
                    name="tutorName"
                    value={values.tutorName ?? ""}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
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