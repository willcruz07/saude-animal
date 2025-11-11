"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/Button";
import { CardContainer } from "@/components/CardContainer";
import { DataTable } from "@/components/DataTable";
import { Input } from "@/components/Input";
import { Tooltip } from "@/components/Tooltip";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { ColumnDef } from "@tanstack/react-table";
import { ClipboardPenIcon, NotebookPen, Trash2, CircleX } from "lucide-react";

type Address = {
  street: string;
  number?: string;
  neighborhood: string;
  city: string;
  state?: string;
  postalCode?: string;
};

type Tutor = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address: Address;
};

function seedTutors(): Tutor[] {
  return [
    {
      id: "t1",
      name: "Ana Paula Souza",
      phone: "(11) 98765-4321",
      email: "ana.souza@email.com",
      address: { street: "Rua das Flores, 120", neighborhood: "Centro", city: "São Paulo", state: "SP" },
    },
    {
      id: "t2",
      name: "Carlos Henrique",
      phone: "(21) 99888-7766",
      email: "carlos.henrique@email.com",
      address: { street: "Av. Atlântica, 1550", neighborhood: "Copacabana", city: "Rio de Janeiro", state: "RJ" },
    },
    {
      id: "t3",
      name: "Mariana Lima",
      phone: "(31) 91234-5678",
      email: "mariana.lima@email.com",
      address: { street: "Rua A, 45", neighborhood: "Savassi", city: "Belo Horizonte", state: "MG" },
    },
    {
      id: "t4",
      name: "João Pedro Alves",
      phone: "(41) 90011-2233",
      email: "joao.alves@email.com",
      address: { street: "Rua XV de Novembro, 320", neighborhood: "Centro", city: "Curitiba", state: "PR" },
    },
    {
      id: "t5",
      name: "Beatriz Ferreira",
      phone: "(71) 95555-1234",
      email: "beatriz.ferreira@email.com",
      address: { street: "Rua do Carmo, 210", neighborhood: "Pelourinho", city: "Salvador", state: "BA" },
    },
  ];
}

export default function TutoresPage() {
  const [tutors, setTutors] = useState<Tutor[]>(() => seedTutors());
  const [search, setSearch] = useState("");

  const [modal, setModal] = useState<{ isVisible: boolean; data?: Tutor | null }>({ isVisible: false, data: null });

  const columns: Array<ColumnDef<Tutor>> = useMemo(
    () => [
      { accessorKey: "name", header: "Nome" },
      { accessorKey: "phone", header: "Telefone" },
      { accessorKey: "email", header: "E-mail" },
      { accessorKey: "address.street", header: "Endereço" },
      { accessorKey: "address.neighborhood", header: "Bairro" },
      { accessorKey: "address.city", header: "Cidade" },
      { accessorKey: "address.state", header: "UF" },
    ],
    [],
  );

  const filteredTutors = useMemo(() => {
    return tutors.filter((t) => {
      const term = search.trim().toLowerCase();
      if (!term) return true;
      return (
        t.name.toLowerCase().includes(term) ||
        t.phone.toLowerCase().includes(term) ||
        (t.email || "").toLowerCase().includes(term) ||
        t.address.street.toLowerCase().includes(term) ||
        t.address.neighborhood.toLowerCase().includes(term) ||
        t.address.city.toLowerCase().includes(term)
      );
    });
  }, [tutors, search]);

  function handleDeleteTutor(row: Tutor) {
    if (typeof window !== "undefined") {
      const ok = window.confirm(`Deseja realmente deletar o tutor ${row.name}?`);
      if (!ok) return;
    }
    setTutors((prev) => prev.filter((t) => t.id !== row.id));
  }

  function handleOpenModal(data?: Tutor | null) {
    setModal({ isVisible: true, data: data ?? null });
  }

  function handleCloseModal() {
    setModal({ isVisible: false, data: null });
  }

  function handleSaveTutor(draft: Tutor) {
    setTutors((prev) => {
      const exists = prev.some((p) => p.id === draft.id && draft.id);
      if (exists) {
        return prev.map((p) => (p.id === draft.id ? { ...p, ...draft } : p));
      }
      const newId = `t${Math.max(0, ...prev.map((p) => parseInt(p.id.replace(/\D/g, "") || "0"))) + 1}`;
      return [...prev, { ...draft, id: draft.id || newId }];
    });
    handleCloseModal();
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tutores</h1>
          <p className="text-muted-foreground">Gerencie seus tutores</p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            lefIcon={<ClipboardPenIcon className="mr-2 size-5" />}
            className="mb-2 h-11"
            label="Cadastrar"
            onClick={() => handleOpenModal(null)}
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
            data={filteredTutors}
            columns={columns as any}
            pagination
            onAction={(row) => {
              const tutor = row as Tutor;
              return (
                <div className="flex gap-4">
                  <Tooltip label="Excluir">
                    <Trash2 onClick={() => handleDeleteTutor(tutor)} className="size-5 cursor-pointer text-slate-500" />
                  </Tooltip>

                  <Tooltip label="Editar">
                    <NotebookPen onClick={() => handleOpenModal(tutor)} className="size-5 cursor-pointer text-slate-500" />
                  </Tooltip>
                </div>
              );
            }}
          />
        </CardContainer>
      </div>

      <Dialog onOpenChange={handleCloseModal} open={modal.isVisible}>
        <DialogContent className="flex min-w-[600px] flex-col">
          <div className="mb-2 flex justify-between">
            <DialogTitle className="text-md text-slate-600">{modal.data ? "Editar tutor" : "Cadastrar tutor"}</DialogTitle>
            <CircleX onClick={handleCloseModal} className="size-5 text-slate-700 hover:cursor-pointer" />
          </div>

          <div className="grid grid-cols-2 gap-4 py-2">
            <Input
              className="col-span-2"
              label="Nome:"
              placeholder="Digite o nome do tutor"
              value={modal.data?.name || ""}
              onChange={(v) =>
                setModal((p) => ({
                  ...p,
                  data: {
                    ...(p.data || ({ id: "", address: { street: "", neighborhood: "", city: "", state: "" } } as Tutor)),
                    name: v,
                  },
                }))
              }
            />
            <Input
              label="Telefone:"
              placeholder="(xx) 9xxxx-xxxx"
              value={modal.data?.phone || ""}
              onChange={(v) =>
                setModal((p) => ({
                  ...p,
                  data: {
                    ...(p.data || ({ id: "", address: { street: "", neighborhood: "", city: "", state: "" } } as Tutor)),
                    phone: v,
                  },
                }))
              }
            />
            <Input
              label="E-mail:"
              placeholder="email@exemplo.com"
              value={modal.data?.email || ""}
              onChange={(v) =>
                setModal((p) => ({
                  ...p,
                  data: {
                    ...(p.data || ({ id: "", address: { street: "", neighborhood: "", city: "", state: "" } } as Tutor)),
                    email: v,
                  },
                }))
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-4 py-2">
            <Input
              className="col-span-2"
              placeholder="Digite o endereço"
              label="Endereço:"
              value={modal.data?.address?.street || ""}
              onChange={(v) =>
                setModal((p) => ({
                  ...p,
                  data: {
                    ...(p.data || ({ id: "", address: { street: "", neighborhood: "", city: "", state: "" } } as Tutor)),
                    address: {
                      ...(p.data?.address || { street: "", neighborhood: "", city: "", state: "" }),
                      street: v,
                    },
                  },
                }))
              }
            />
            <Input
              placeholder="Digite o bairro"
              label="Bairro:"
              value={modal.data?.address?.neighborhood || ""}
              onChange={(v) =>
                setModal((p) => ({
                  ...p,
                  data: {
                    ...(p.data || ({ id: "", address: { street: "", neighborhood: "", city: "", state: "" } } as Tutor)),
                    address: {
                      ...(p.data?.address || { street: "", neighborhood: "", city: "", state: "" }),
                      neighborhood: v,
                    },
                  },
                }))
              }
            />
            <Input
              placeholder="Digite a cidade"
              label="Cidade:"
              value={modal.data?.address?.city || ""}
              onChange={(v) =>
                setModal((p) => ({
                  ...p,
                  data: {
                    ...(p.data || ({ id: "", address: { street: "", neighborhood: "", city: "", state: "" } } as Tutor)),
                    address: {
                      ...(p.data?.address || { street: "", neighborhood: "", city: "", state: "" }),
                      city: v,
                    },
                  },
                }))
              }
            />
            <Input
              placeholder="UF"
              label="UF:"
              value={modal.data?.address?.state || ""}
              onChange={(v) =>
                setModal((p) => ({
                  ...p,
                  data: {
                    ...(p.data || ({ id: "", address: { street: "", neighborhood: "", city: "", state: "" } } as Tutor)),
                    address: {
                      ...(p.data?.address || { street: "", neighborhood: "", city: "", state: "" }),
                      state: v,
                    },
                  },
                }))
              }
            />
          </div>

          <DialogFooter>
            <Button
              className="flex-1"
              label={modal.data ? "Salvar" : "Cadastrar"}
              onClick={() => modal.data && handleSaveTutor(modal.data)}
            />
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
