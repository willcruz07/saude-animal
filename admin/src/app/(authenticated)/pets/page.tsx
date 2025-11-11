"use client";

import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/Button";
import { CardContainer } from "@/components/CardContainer";
import { DataTable } from "@/components/DataTable";
import { Input } from "@/components/Input";
import { Tooltip } from "@/components/Tooltip";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

import { useMessages } from "@/hook/useMessages";
import { useAuth } from "@/store/useAuth";
import { usePets } from "@/store/usePets";
import { IPet } from "@/store/usePets/types";
import { Trash2, NotebookPen, PawPrint } from "lucide-react";

import * as Yup from "yup";
import { Formik } from "formik";

const columns = [
  {
    accessorKey: "name",
    header: "Nome",
    cell: ({ row }: any) => <span>{row?.original?.name}</span>,
  },
  {
    accessorKey: "species",
    header: "Espécie",
    cell: ({ row }: any) => <span>{row?.original?.species}</span>,
  },
  {
    accessorKey: "breed",
    header: "Raça",
    cell: ({ row }: any) => <span>{row?.original?.breed ?? "-"}</span>,
  },
  {
    accessorKey: "tutorName",
    header: "Tutor",
    cell: ({ row }: any) => <span>{row?.original?.tutorName ?? "-"}</span>,
  },
];

const schema = Yup.object().shape({
  name: Yup.string().required("Informe o nome do pet"),
  species: Yup.mixed<IPet["species"]>().oneOf(["dog", "cat", "other"]).required("Informe a espécie"),
  breed: Yup.string().optional(),
  tutorName: Yup.string().optional(),
});

export default function PetsPage() {
  const { onShowMessage } = useMessages();
  const { startListenerPets, pets, deletePet, setPet } = usePets();
  const { currentUser } = useAuth();

  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<{ isVisible: boolean; data?: IPet }>({ isVisible: false });

  useEffect(() => {
    const unsubscribe = startListenerPets();
    return () => (unsubscribe ? unsubscribe() : undefined);
  }, [currentUser]);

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

  const handleDelete = async (pet: IPet) => {
    await deletePet(pet.id);
    onShowMessage({
      type: "MESSAGE",
      title: "Atenção!",
      description: "Pet deletado com sucesso",
      buttonText: "Ok",
      isVisible: true,
    });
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
            onClick={() => setModal((pS) => ({ ...pS, isVisible: true }))}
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
                        onShowMessage({
                          type: "QUESTION",
                          title: "Atenção!",
                          description: `Deseja realmente deletar o pet ${row.name} ?`,
                          messageType: "error",
                          isVisible: true,
                          onConfirm: () => handleDelete(row as any),
                        });
                      }}
                      className="size-5 cursor-pointer text-slate-500"
                    />
                  </Tooltip>

                  <Tooltip label="Editar">
                    <NotebookPen
                      onClick={() => setModal((pS) => ({ ...pS, isVisible: true, data: row as any }))}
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
              tutorName: modal?.data?.tutorName ?? "",
            } as IPet}
            validationSchema={schema}
            onSubmit={async (values, { setSubmitting }) => {
              await setPet(values);
              setSubmitting(false);
              setModal((pS) => ({ ...pS, isVisible: false, data: undefined }));
              onShowMessage({
                type: "MESSAGE",
                title: "Sucesso",
                description: "Pet salvo com sucesso",
                isVisible: true,
                buttonText: "Ok",
              });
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