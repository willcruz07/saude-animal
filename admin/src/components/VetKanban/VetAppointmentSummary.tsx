"use client";
import { CSS } from "@dnd-kit/utilities";
import { useSortable } from "@dnd-kit/sortable";
import { Appointment, AnimalSpecies } from "@/hook/useAppointmentsBoard";
import { IAppointmentDragData } from "./VetAppointmentCard";

interface VetAppointmentSummaryProps {
  appointment: Appointment;
  isOverlay?: boolean;
  onClick?: (appointment: Appointment) => void;
}

export default function VetAppointmentSummary({ appointment, isOverlay, onClick }: VetAppointmentSummaryProps) {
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

  const speciesLabel = (species: AnimalSpecies) => {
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
  };

  const procedureLabel = (type: Appointment["procedure"]["type"]) => {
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
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-lg border bg-white shadow-sm p-3 ${isDragging ? "opacity-80" : ""} ${
        isOverlay ? "ring-2 ring-primary/50" : ""
      }`}
      onClick={() => onClick?.(appointment)}
      {...attributes}
      {...listeners}
    >
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold">{appointment.appointmentNumber}</div>
        <div className="text-xs text-muted-foreground">{appointment.pet.name}</div>
      </div>
      <div className="text-xs text-muted-foreground mt-1">
        {speciesLabel(appointment.pet.species)} • {appointment.pet.breed}
      </div>
      <div className="text-xs mt-1">{procedureLabel(appointment.procedure.type)}</div>
      {scheduledStr && (
        <div className="text-xs text-muted-foreground">
          Agendado: {scheduledStr}
          {appointment.scheduledPeriod ? ` • ${appointment.scheduledPeriod === 'MANHA' ? 'Manhã' : appointment.scheduledPeriod === 'TARDE' ? 'Tarde' : 'Noite'}` : ''}
        </div>
      )}
    </div>
  );
}