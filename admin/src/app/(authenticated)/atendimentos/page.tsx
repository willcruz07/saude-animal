'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { CardContainer } from '@/components/CardContainer';
import { DateRangeFilter, DateRange } from '@/components/DateRangeFilter';
import VetDropZone from '@/components/VetKanban/VetDropZone';
import VetAppointmentCard from '@/components/VetKanban/VetAppointmentCard';
import VetAppointmentSummary from '@/components/VetKanban/VetAppointmentSummary';
import AppointmentDetailsDialog from '@/components/VetKanban/AppointmentDetailsDialog';

import { hasDraggableData } from '@/lib/utils';

import { useAppointmentsBoard, Appointment, AppointmentStatus, Column, DisplayMode, DayPeriod, ServiceType } from '@/hook/useAppointmentsBoard';
import {
  DndContext,
  Announcements,
  useSensors,
  useSensor,
  MouseSensor,
  TouchSensor,
  UniqueIdentifier,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
  DragOverlay,
} from '@dnd-kit/core';
import { arrayMove, SortableContext } from '@dnd-kit/sortable';

export default function AppointmentsBoardPage() {
  const { columns, appointments, setAppointments, updateAppointmentStatus, updateAppointmentSchedule, updateAppointmentProcedure, displayMode, setDisplayMode } =
    useAppointmentsBoard();

  const [activeColumn, setActiveColumn] = useState<Column | null>(null);
  const [activeAppointment, setActiveAppointment] = useState<Appointment | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>({ from: null, to: null });
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  const pickedUpAppointmentsColumn = useRef<AppointmentStatus | null>(null);

  const columnsId = useMemo(() => columns.map((column) => column.id), [columns]);

  const filteredAppointments = useMemo(() => {
    if (!dateRange.from && !dateRange.to) {
      return appointments;
    }

    return appointments.filter((apt) => {
      const aptDate = apt.createdAt ? new Date(apt.createdAt) : new Date();

      if (dateRange.from && aptDate < dateRange.from) {
        return false;
      }

      if (dateRange.to && aptDate > dateRange.to) {
        return false;
      }

      return true;
    });
  }, [appointments, dateRange]);

  const getFilteredAppointmentsCount = (columnId: AppointmentStatus) => {
    return filteredAppointments.filter((apt) => apt.status === columnId).length;
  };

  const getFilteredAppointmentsByStatus = (columnId: AppointmentStatus) => {
    return filteredAppointments.filter((apt) => apt.status === columnId);
  };

  const sensors = useSensors(useSensor(MouseSensor), useSensor(TouchSensor));

  useEffect(() => {
    setIsMounted(true);
  }, [isMounted]);

  if (!isMounted) return;

  const getDraggingAppointmentData = (appointmentId: UniqueIdentifier, columnId: AppointmentStatus) => {
    const appointmentInColumn = filteredAppointments?.filter((apt) => apt.status === columnId);
    const appointmentPosition = appointmentInColumn?.findIndex((apt) => apt.id === appointmentId);
    const column = columns.find((column) => column.id === columnId);

    return {
      appointmentInColumn,
      appointmentPosition,
      column,
    };
  };

  const onDragStart = (event: DragStartEvent) => {
    if (!hasDraggableData(event.active)) return;

    const data = event.active.data.current;

    if (data?.type === 'Column') {
      return setActiveColumn(data.column as Column);
    }

    if (data?.type === 'Appointment') {
      return setActiveAppointment(data.appointment as Appointment);
    }
  };

  const onDragEnd = (event: DragEndEvent) => {
    setActiveColumn(null);
    setActiveAppointment(null);

    const { active, over } = event;

    if (!over || !hasDraggableData(active)) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const activeData = active.data.current;

    if (activeData?.type === 'Column') return; // colunas não reordenáveis
  };

  const onDragOver = (event: DragOverEvent) => {
    const { active, over } = event;

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    if (!hasDraggableData(active)) return;

    const activeData = active.data.current;
    const isActiveAnAppointment = activeData?.type === 'Appointment';

    if (!isActiveAnAppointment) return;

    // Sobre uma coluna
    const isOverAColumn = columns.some((col) => col.id === overId);

    if (isOverAColumn) {
      const activeIndex = appointments.findIndex((apt) => apt.id === activeId);
      const activeAppointment = appointments[activeIndex];

      if (activeAppointment && activeAppointment.status !== (overId as AppointmentStatus)) {
        const updated = [...appointments];
        updated[activeIndex] = { ...activeAppointment, status: overId as AppointmentStatus };
        setAppointments(updated);

        updateAppointmentStatus(activeAppointment.id, overId as AppointmentStatus).catch(() => {
          setAppointments(appointments);
        });
      }
      return;
    }

    if (hasDraggableData(over)) {
      const overData = over.data.current;
      const isOverAppointment = overData?.type === 'Appointment';

      if (isOverAppointment) {
        const activeIndex = appointments.findIndex((apt) => apt.id === activeId);
        const overIndex = appointments.findIndex((apt) => apt.id === overId);
        const activeAppointment = appointments[activeIndex];
        const overAppointment = appointments[overIndex];

        if (activeAppointment && overAppointment && activeAppointment.status !== overAppointment.status) {
          updateAppointmentStatus(activeAppointment.id, overAppointment.status).catch(() => {});
        }

        setAppointments(arrayMove(appointments, activeIndex, overIndex));
      }
    }
  };

  const announcements: Announcements = {
    onDragStart({ active }) {
      if (!hasDraggableData(active)) return;

      if (active.data.current?.type === 'Column') {
        const startColumnIndex = columnsId.findIndex((id) => id === active.id);
        const startColumn = columns[startColumnIndex];
        return `Pegou a coluna ${startColumn?.title} na posição ${startColumnIndex + 1} de ${columnsId?.length}`;
      } else if (active.data.current?.type === 'Appointment') {
        pickedUpAppointmentsColumn.current = active.data.current.appointment.status;
        const { column, appointmentInColumn, appointmentPosition } = getDraggingAppointmentData(
          active.id,
          pickedUpAppointmentsColumn.current,
        );
        return `Pegou o atendimento ${active.data.current.appointment.appointmentNumber} na posição ${appointmentPosition + 1} de ${appointmentInColumn.length} na coluna ${column?.title}`;
      }
    },

    onDragOver({ active, over }) {
      if (!hasDraggableData(active) || !hasDraggableData(over)) return;

      if (active.data.current?.type === 'Column' && over.data.current?.type === 'Column') {
        const overColumnIndex = columnsId.findIndex((id) => id === over.id);
        return `Coluna ${active.data.current.column.title} foi movida sobre ${over.data.current.column.title} na posição ${overColumnIndex + 1} de ${columnsId.length}`;
      } else if (active.data.current?.type === 'Appointment' && over.data.current?.type === 'Appointment') {
        const { appointmentInColumn, appointmentPosition, column } = getDraggingAppointmentData(
          over.id,
          over.data.current.appointment.status,
        );

        if (over.data.current.appointment.status !== pickedUpAppointmentsColumn.current) {
          return `Atendimento ${active.data.current.appointment.appointmentNumber} foi movido para coluna ${column?.title} na posição ${appointmentPosition + 1} de ${appointmentInColumn?.length}`;
        }
      }
    },

    onDragEnd({ active, over }) {
      if (!hasDraggableData(active) || !hasDraggableData(over)) {
        pickedUpAppointmentsColumn.current = null;
        return;
      }

      if (active.data.current?.type === 'Column' && over.data.current?.type === 'Column') {
        const overColumnPosition = columnsId.findIndex((id) => id === over.id);
        return `Coluna ${active.data.current.column.title} foi solta na posição ${overColumnPosition + 1} de ${columnsId.length}`;
      } else if (active.data.current?.type === 'Appointment' && over.data.current?.type === 'Appointment') {
        const { column, appointmentInColumn, appointmentPosition } = getDraggingAppointmentData(
          over.id,
          over.data.current?.appointment.status,
        );

        if (over.data.current.appointment.status !== pickedUpAppointmentsColumn.current) {
          return `Atendimento solto na coluna ${column?.title} na posição ${appointmentPosition + 1} de ${appointmentInColumn.length}`;
        }
        return `Atendimento solto na posição ${appointmentPosition + 1} de ${appointmentInColumn.length + 1} de ${column?.title}`;
      }
      pickedUpAppointmentsColumn.current = null;
    },

    onDragCancel({ active }) {
      pickedUpAppointmentsColumn.current = null;
      if (!hasDraggableData(active)) return;
      return `Arraste de ${active.data.current?.type} cancelado`;
    },
  };

  const onCardClick = (apt: Appointment) => {
    setSelectedAppointment(apt);
    setDetailsOpen(true);
  };

  const handleSaveSchedule = (appointmentId: string, date: Date | null, period: DayPeriod | null) => {
    updateAppointmentSchedule(appointmentId, date, period);
  };

  const handleSaveProcedure = (appointmentId: string, type: ServiceType, description?: string) => {
    updateAppointmentProcedure(appointmentId, type, description);
  };

  const getColumnBgColor = (columnId: AppointmentStatus) => {
    switch (columnId) {
      case 'PENDING':
        return 'bg-amber-50';
      case 'SCHEDULED':
        return 'bg-blue-50';
      case 'IN_PROGRESS':
        return 'bg-orange-50';
      case 'FINISHED':
        return 'bg-green-50';
      case 'CANCELLED':
        return 'bg-red-50';
      default:
        return 'bg-gray-50';
    }
  };

  const getHeaderBgColor = (columnId: AppointmentStatus) => {
    switch (columnId) {
      case 'PENDING':
        return 'bg-amber-100 border-amber-200';
      case 'SCHEDULED':
        return 'bg-blue-100 border-blue-200';
      case 'IN_PROGRESS':
        return 'bg-orange-100 border-orange-200';
      case 'FINISHED':
        return 'bg-green-100 border-green-200';
      case 'CANCELLED':
        return 'bg-red-100 border-red-200';
      default:
        return 'bg-white border-gray-200';
    }
  };

  return (
    <div className="flex h-screen flex-col bg-gray-50">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Atendimentos</h1>
          <p className="text-muted-foreground">Gerencie os atendimentos de pets</p>
        </div>

        <div className="flex items-center gap-2">
          <DateRangeFilter dateRange={dateRange} onDateRangeChange={setDateRange} className="w-auto" />
        </div>
      </div>

      <div className="mt-6 flex flex-1 overflow-hidden">
        <CardContainer className="overflow-hidden">
          <DndContext accessibility={{ announcements }} sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragOver={onDragOver}>
            <SortableContext items={columnsId}>
              <div className="flex h-full w-full">
                {columns?.map((column) => (
                  <div key={column.id} className={`flex min-w-0 flex-1 flex-col border-r border-gray-200 last:border-r-0 ${getColumnBgColor(column.id)}`}>
                    <div className={`border-b p-4 ${getHeaderBgColor(column.id)}`}>
                      <h3 className="text-center font-semibold text-gray-900">{column.title}</h3>
                      <div className="mt-1 text-center text-xs text-gray-600">{getFilteredAppointmentsCount(column.id)} atendimentos</div>
                    </div>

                    <VetDropZone
                      columnId={column.id}
                      appointments={getFilteredAppointmentsByStatus(column.id)}
                      displayMode={displayMode as DisplayMode}
                      onCardClick={onCardClick}
                    />
                  </div>
                ))}
              </div>
            </SortableContext>

            {'document' in window &&
              createPortal(
                <DragOverlay>
                  {activeColumn && (
                    <div className="w-80 rounded-lg bg-gray-100 p-4">
                      <h3 className="mb-4 text-center font-semibold">{activeColumn.title}</h3>
                    </div>
                  )}
                  {activeAppointment &&
                    (displayMode === 'summary' ? (
                      <VetAppointmentSummary appointment={activeAppointment} isOverlay />
                    ) : (
                      <VetAppointmentCard appointment={activeAppointment} isOverlay />
                    ))}
                </DragOverlay>,
                document.body,
              )}
          </DndContext>
        </CardContainer>
      </div>

      <AppointmentDetailsDialog open={detailsOpen} appointment={selectedAppointment} onOpenChange={setDetailsOpen} onSaveSchedule={handleSaveSchedule} onSaveProcedure={handleSaveProcedure} />
    </div>
  );
}
