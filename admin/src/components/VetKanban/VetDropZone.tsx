"use client";
import { useDroppable } from "@dnd-kit/core";
import VetAppointmentCard from "./VetAppointmentCard";
import VetAppointmentSummary from "./VetAppointmentSummary";
import { Appointment, AppointmentStatus, DisplayMode } from "@/hook/useAppointmentsBoard";

interface VetDropZoneProps {
  columnId: AppointmentStatus;
  appointments: Appointment[];
  displayMode: DisplayMode;
  onCardClick?: (appointment: Appointment) => void;
}

function getHoverColor(columnId: AppointmentStatus) {
  switch (columnId) {
    case "PENDING":
      return "hover:bg-yellow-50";
    case "SCHEDULED":
      return "hover:bg-blue-50";
    case "IN_PROGRESS":
      return "hover:bg-orange-50";
    case "FINISHED":
      return "hover:bg-green-50";
    case "CANCELLED":
      return "hover:bg-red-50";
  }
}

function getTextColor(columnId: AppointmentStatus) {
  switch (columnId) {
    case "PENDING":
      return "text-yellow-600";
    case "SCHEDULED":
      return "text-blue-600";
    case "IN_PROGRESS":
      return "text-orange-600";
    case "FINISHED":
      return "text-green-600";
    case "CANCELLED":
      return "text-red-600";
  }
}

export default function VetDropZone({ columnId, appointments, displayMode, onCardClick }: VetDropZoneProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: columnId,
    data: { type: "Column", column: columnId },
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex-1 overflow-y-auto rounded-md p-2 ${getHoverColor(columnId)} ${isOver ? "ring-2 ring-primary/40" : ""}`}
    >
      {appointments.length === 0 ? (
        <div className={`text-xs text-muted-foreground px-2 py-3 ${getTextColor(columnId)}`}>Nenhum atendimento</div>
      ) : (
        <div className="space-y-2">
          {appointments.map((apt) =>
            displayMode === "summary" ? (
              <VetAppointmentSummary key={apt.id} appointment={apt} onClick={onCardClick} />
            ) : (
              <VetAppointmentCard key={apt.id} appointment={apt} onClick={onCardClick} />
            ),
          )}
        </div>
      )}
    </div>
  );
}