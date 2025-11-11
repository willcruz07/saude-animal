"use client";
import { CSS } from "@dnd-kit/utilities";
import { useSortable } from "@dnd-kit/sortable";
import { Appointment, AppointmentStatus, AnimalSpecies } from "@/hook/useAppointmentsBoard";
import { User, PawPrint, CalendarDays, ClipboardList, Eye, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface IAppointmentDragData {
  type: "Appointment";
  appointment: Appointment;
}

interface VetAppointmentCardProps {
  appointment: Appointment;
  isOverlay?: boolean;
  onClick?: (appointment: Appointment) => void;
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
    default:
      return status;
  }
}

function statusBadgeClass(status: AppointmentStatus) {
  switch (status) {
    case "PENDING":
      return "bg-yellow-100 text-yellow-800 border-yellow-300";
    case "SCHEDULED":
      return "bg-blue-100 text-blue-800 border-blue-300";
    case "IN_PROGRESS":
      return "bg-orange-100 text-orange-800 border-orange-300";
    case "FINISHED":
      return "bg-green-100 text-green-800 border-green-300";
    case "CANCELLED":
      return "bg-red-100 text-red-800 border-red-300";
  }
}

function speciesLabel(species: AnimalSpecies) {
  switch (species) {
    case "DOG":
      return "Cão";
    case "CAT":
      return "Gato";
    case "BIRD":
      return "Ave";
    case "RABBIT":
      return "Coelho";
    default:
      return "Outro";
  }
}

function procedureLabel(type: Appointment["procedure"]["type"]) {
  switch (type) {
    case "CONSULTATION":
      return "Consulta";
    case "VACCINATION":
      return "Vacinação";
    case "GROOMING":
      return "Banho e tosa";
    case "SURGERY":
      return "Cirurgia";
    case "EXAM":
      return "Exame";
    default:
      return String(type);
  }
}

export default function VetAppointmentCard({ appointment, isOverlay, onClick }: VetAppointmentCardProps) {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: appointment.id,
    data: { type: "Appointment", appointment } as IAppointmentDragData,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const scheduledStr = appointment.scheduledAt
    ? appointment.scheduledAt.toLocaleDateString()
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group rounded-2xl border-0 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5 transition-shadow ${
        isDragging ? "opacity-90 shadow-[0_12px_28px_rgba(0,0,0,0.08)]" : ""
      } ${isOverlay ? "ring-2 ring-primary/50" : ""}`}
      {...attributes}
    >
      <div className="flex items-center justify-between px-4 py-2.5 border-b bg-gradient-to-r from-muted/60 to-transparent">
        <div className="text-sm font-semibold tracking-tight">Atendimento {appointment.appointmentNumber}</div>
        <div className={`text-[11px] px-2.5 py-1 rounded-full border font-medium ${statusBadgeClass(appointment.status)}`}>
          {statusLabel(appointment.status)}
        </div>
      </div>
      <div className="p-4 space-y-4">
        {scheduledStr && (
          <div className="text-[12px] text-muted-foreground flex items-center gap-1">
            <CalendarDays className="h-3.5 w-3.5" />
            <span>
              Agendado para {scheduledStr}
              {appointment.scheduledPeriod ? ` • ${appointment.scheduledPeriod === 'MANHA' ? 'Manhã' : appointment.scheduledPeriod === 'TARDE' ? 'Tarde' : 'Noite'}` : ''}
            </span>
          </div>
        )}
        {/* Tutor - single column */}
        <div>
          <div className="text-[12px] font-semibold mb-1 flex items-center gap-1"><User className="h-3.5 w-3.5" /> Tutor</div>
          <div className="inline-flex items-center gap-2 rounded-md bg-muted/40 px-2.5 py-1.5">
            <span className="text-[13px] font-medium tracking-tight">{appointment.tutor.name}</span>
            <span className="text-[12px] text-muted-foreground">{appointment.tutor.phone}</span>
          </div>
          <div className="text-[12px] text-muted-foreground mt-1">
            {appointment.tutor.address.street}, {appointment.tutor.address.neighborhood}
          </div>
          <div className="text-[12px] text-muted-foreground">
            {appointment.tutor.address.city}
            {appointment.tutor.address.state ? ` - ${appointment.tutor.address.state}` : ""}
          </div>
        </div>

        {/* Pet - single column below tutor */}
        <div>
          <div className="text-[12px] font-semibold mb-1 flex items-center gap-1"><PawPrint className="h-3.5 w-3.5" /> Pet</div>
          <div className="inline-flex items-center gap-2 rounded-md bg-muted/40 px-2.5 py-1.5">
            <span className="text-[13px] font-medium tracking-tight">{appointment.pet.name}</span>
            <span className="text-[12px] text-muted-foreground">{speciesLabel(appointment.pet.species)}</span>
            <span className="text-[12px] text-muted-foreground">{appointment.pet.breed}</span>
          </div>
          {appointment.pet.ageYears && (
            <div className="text-[12px] text-muted-foreground mt-1">
              Idade: {appointment.pet.ageYears} anos
              {appointment.pet.weightKg ? ` • ${appointment.pet.weightKg} kg` : ""}
            </div>
          )}
        </div>

        <div>
          <div className="text-[12px] font-semibold mb-1 flex items-center gap-1"><ClipboardList className="h-3.5 w-3.5" /> Procedimento</div>
          <div className="inline-flex items-center gap-2">
            <span className="text-[13px] font-medium tracking-tight">{procedureLabel(appointment.procedure.type)}</span>
          </div>
          {appointment.procedure.description && (
            <div className="text-[12px] text-muted-foreground">{appointment.procedure.description}</div>
          )}
        </div>

        {appointment.notes && (
          <div>
            <div className="text-[12px] font-semibold mb-1">Notas</div>
            <div className="text-[12px] text-muted-foreground">{appointment.notes}</div>
          </div>
        )}

        {/* Ações: Detalhes e Mover (omit in overlay) */}
        {!isOverlay && (
          <div className="flex items-center justify-between pt-2">
            <Button
              variant="secondary"
              size="sm"
              className="gap-1"
              onClick={() => onClick?.(appointment)}
            >
              <Eye className="h-4 w-4" /> Detalhes
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="gap-1 cursor-grab active:cursor-grabbing"
              aria-label="Mover"
              {...listeners}
            >
              <GripVertical className="h-4 w-4" /> Mover
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}