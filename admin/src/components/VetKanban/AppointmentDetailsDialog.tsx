"use client";
import { useEffect, useState } from "react";
import { Appointment, AppointmentStatus, DayPeriod, ServiceType } from "@/hook/useAppointmentsBoard";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface AppointmentDetailsDialogProps {
  open: boolean;
  appointment?: Appointment | null;
  onOpenChange: (open: boolean) => void;
  onSaveSchedule?: (appointmentId: string, date: Date | null, period: DayPeriod | null) => void;
  onSaveProcedure?: (appointmentId: string, type: ServiceType, description?: string) => void;
}

function statusLabel(status: AppointmentStatus) {
  switch (status) {
    case "PENDING":
      return "Pendente";
    case "SCHEDULED":
      return "Agendado";
    case "IN_PROGRESS":
      return "Em atendimento";
    case "FINISHED":
      return "Finalizado";
    case "CANCELLED":
      return "Cancelado";
  }
}

export default function AppointmentDetailsDialog({ open, appointment, onOpenChange, onSaveSchedule, onSaveProcedure }: AppointmentDetailsDialogProps) {
  const [dateValue, setDateValue] = useState<string>("");
  const [timeValue, setTimeValue] = useState<string>("");
  const [periodValue, setPeriodValue] = useState<DayPeriod | "">("");
  const [procType, setProcType] = useState<ServiceType | "">("");
  const [procDesc, setProcDesc] = useState<string>("");

  // Sync local state when the selected appointment changes
  useEffect(() => {
    if (!appointment) {
      setDateValue("");
      setTimeValue("");
      setPeriodValue("");
      setProcType("");
      setProcDesc("");
      return;
    }
    if (appointment.scheduledAt) {
      const d = appointment.scheduledAt;
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      setDateValue(`${yyyy}-${mm}-${dd}`);
      const hh = String(d.getHours()).padStart(2, '0');
      const min = String(d.getMinutes()).padStart(2, '0');
      setTimeValue(`${hh}:${min}`);
    } else {
      setDateValue("");
      setTimeValue("");
    }
    setPeriodValue(appointment.scheduledPeriod ?? "");
    setProcType(appointment.procedure.type);
    setProcDesc(appointment.procedure.description ?? "");
  }, [appointment]);

  const copyPhone = async () => {
    if (!appointment?.tutor.phone) return;
    try {
      await navigator.clipboard.writeText(appointment.tutor.phone);
    } catch {}
  };

  const telHref = appointment?.tutor.phone ? `tel:${appointment.tutor.phone}` : undefined;
  const mailHref = appointment?.tutor.email ? `mailto:${appointment.tutor.email}` : undefined;

  const speciesLabel = (species: Appointment['pet']['species']) => {
    switch (species) {
      case 'DOG':
        return 'Cão';
      case 'CAT':
        return 'Gato';
      case 'BIRD':
        return 'Ave';
      case 'RABBIT':
        return 'Coelho';
      default:
        return 'Outro';
    }
  };

  const procedureLabel = (type: Appointment['procedure']['type']) => {
    switch (type) {
      case 'CONSULTATION':
        return 'Consulta';
      case 'VACCINATION':
        return 'Vacinação';
      case 'GROOMING':
        return 'Banho e tosa';
      case 'SURGERY':
        return 'Cirurgia';
      case 'EXAM':
        return 'Exame';
      default:
        return String(type);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            Atendimento {appointment?.appointmentNumber} {appointment && `• ${statusLabel(appointment.status)}`}
          </DialogTitle>
          {appointment?.scheduledAt && (
            <DialogDescription>
              Agendado para {appointment.scheduledAt.toLocaleString()}
            </DialogDescription>
          )}
        </DialogHeader>

        {appointment && (
          <div className="space-y-6">
            <section>
              <h3 className="text-sm font-semibold mb-2">Tutor</h3>
              <div className="text-sm">{appointment.tutor.name}</div>
              <div className="text-sm text-muted-foreground">{appointment.tutor.phone}</div>
              <div className="text-sm text-muted-foreground">{appointment.tutor.email}</div>
              <div className="text-sm text-muted-foreground">
                {appointment.tutor.address.street}, {appointment.tutor.address.neighborhood}, {appointment.tutor.address.city}
                {appointment.tutor.address.state ? ` - ${appointment.tutor.address.state}` : ""}
              </div>
              <div className="flex gap-2 mt-2">
                {telHref && (
                  <a href={telHref}>
                    <Button variant="secondary">Ligar</Button>
                  </a>
                )}
                <Button variant="secondary" onClick={copyPhone}>Copiar telefone</Button>
                {mailHref && (
                  <a href={mailHref}>
                    <Button variant="secondary">Enviar e-mail</Button>
                  </a>
                )}
              </div>
            </section>

            <section>
              <h3 className="text-sm font-semibold mb-2">Pet</h3>
              <div className="text-sm">{appointment.pet.name}</div>
              <div className="text-sm text-muted-foreground">{speciesLabel(appointment.pet.species)} • {appointment.pet.breed}</div>
              {(appointment.pet.ageYears || appointment.pet.weightKg) && (
                <div className="text-sm text-muted-foreground">
                  {appointment.pet.ageYears ? `Idade: ${appointment.pet.ageYears} anos` : ""}
                  {appointment.pet.weightKg ? ` • ${appointment.pet.weightKg} kg` : ""}
                </div>
              )}
              {appointment.pet.notes && (
                <div className="text-xs text-muted-foreground mt-1">{appointment.pet.notes}</div>
              )}
            </section>

            <section>
              <h3 className="text-sm font-semibold mb-2">Procedimento</h3>
              <div className="grid md:grid-cols-3 gap-3">
                <div className="flex flex-col">
                  <label className="text-xs text-muted-foreground mb-1">Tipo de atendimento</label>
                  <select
                    className="rounded-md border px-3 py-2 text-sm"
                    value={procType || ''}
                    onChange={(e) => setProcType((e.target.value || '') as ServiceType | '')}
                  >
                    <option value="">Selecione</option>
                    <option value="CONSULTATION">Consulta</option>
                    <option value="VACCINATION">Vacinação</option>
                    <option value="GROOMING">Banho e tosa</option>
                    <option value="SURGERY">Cirurgia</option>
                    <option value="EXAM">Exame</option>
                  </select>
                </div>
                <div className="md:col-span-2 flex flex-col">
                  <label className="text-xs text-muted-foreground mb-1">Descrição</label>
                  <input
                    type="text"
                    placeholder="Detalhes do atendimento"
                    className="rounded-md border px-3 py-2 text-sm"
                    value={procDesc}
                    onChange={(e) => setProcDesc(e.target.value)}
                  />
                </div>
              </div>
              {(appointment.procedure.estimatedDurationMin || appointment.procedure.cost) && (
                <div className="text-sm text-muted-foreground mt-2">
                  {appointment.procedure.estimatedDurationMin ? `Duração estimada: ${appointment.procedure.estimatedDurationMin} min` : ""}
                  {appointment.procedure.cost ? ` • Valor: R$ ${appointment.procedure.cost.toFixed(2)}` : ""}
                </div>
              )}
            </section>

            <section>
              <h3 className="text-sm font-semibold mb-2">Informações</h3>
              <div className="text-sm text-muted-foreground">Criado em {appointment.createdAt.toLocaleString()}</div>
              {appointment.notes && (
                <div className="text-sm mt-1">Notas: {appointment.notes}</div>
              )}
            </section>

            <section>
              <h3 className="text-sm font-semibold mb-2">Agendamento</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div className="flex flex-col">
                  <label className="text-xs text-muted-foreground mb-1">Dia</label>
                  <input
                    type="date"
                    className="rounded-md border px-3 py-2 text-sm"
                    value={dateValue}
                    onChange={(e) => setDateValue(e.target.value)}
                  />
                </div>
                <div className="flex flex-col">
                  <label className="text-xs text-muted-foreground mb-1">Hora</label>
                  <input
                    type="time"
                    className="rounded-md border px-3 py-2 text-sm"
                    value={timeValue}
                    onChange={(e) => setTimeValue(e.target.value)}
                  />
                </div>
                <div className="flex flex-col">
                  <label className="text-xs text-muted-foreground mb-1">Período</label>
                  <select
                    className="rounded-md border px-3 py-2 text-sm"
                    value={periodValue ?? ''}
                    onChange={(e) => setPeriodValue((e.target.value || '') as DayPeriod | '')}
                  >
                    <option value="">Selecione</option>
                    <option value="MANHA">Manhã</option>
                    <option value="TARDE">Tarde</option>
                    <option value="NOITE">Noite</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <Button
                  onClick={() => {
                    let date: Date | null = null;
                    if (dateValue) {
                      const time = timeValue || '12:00';
                      date = new Date(`${dateValue}T${time}:00`);
                    }
                    const period = (periodValue || null) as DayPeriod | null;
                    if (appointment && onSaveSchedule) {
                      onSaveSchedule(appointment.id, date, period);
                    }
                    if (appointment && onSaveProcedure && procType) {
                      onSaveProcedure(appointment.id, procType as ServiceType, procDesc || undefined);
                    }
                    onOpenChange(false);
                  }}
                >
                  Salvar agendamento
                </Button>
                <Button variant="secondary" onClick={() => onOpenChange(false)}>Cancelar</Button>
              </div>
            </section>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}