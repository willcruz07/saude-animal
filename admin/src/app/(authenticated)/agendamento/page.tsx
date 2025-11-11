'use client';

import { useCallback, useState } from 'react';

import { Button } from '@/components/Button';
import {
  Calendar,
  CalendarCurrentDate,
  CalendarDayView,
  CalendarEvent,
  CalendarMonthView,
  CalendarNextTrigger,
  CalendarPrevTrigger,
  CalendarTodayTrigger,
  CalendarViewTrigger,
  CalendarWeekView,
} from '@/components/FullCalendar';
import { Card } from '@/components/ui/card';

import { useNavigation } from '@/hook/useNavigation';
import { ROUTES } from '@/paths';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';

import { ISchedulingDataProps, ModalScheduling } from './components/modal-scheduling';

export default function Scheduling() {
  const { navigateTo } = useNavigation();

  const [modalSchedule, setModalSchedule] = useState<{ isVisible: boolean; data?: ISchedulingDataProps }>({
    isVisible: false,
  });

  const handleSetScheduling = useCallback(() => {
    navigateTo(ROUTES.AUTHENTICATED.SCHEDULING_DETAILS('new'));
  }, []);

  const handleCellClick = useCallback((date: Date, event?: CalendarEvent) => {
    setModalSchedule({
      isVisible: true,
      data: {
        id: event?.id ? event?.id : 'new',
        start: event?.start ? event?.start : date,
        end: event?.end ? event?.end : new Date(date.getTime() + 60 * 60 * 1000), // Adiciona 1 hora por padrão
        title: event?.title ? event?.title : '',
        description: event?.description ? event?.description : '',
        status: event?.status ? event?.status : 'Pendente',
        unity: event?.unity ? event?.unity : 'TERESOPOLIS',
        observation: event?.observation ? event?.observation : '',
        patient: event?.patient ? event?.patient : undefined,
      },
    });
  }, []);

  return (
    <>
      <div style={{ maxHeight: 'calc(100% - 12rem)' }} className="flex h-full flex-1 flex-col gap-4 pt-6">
        <Calendar onCellClick={handleCellClick} disablePastDays={false} hideEvents={false}>
          <div style={{ height: 'calc(100vh - 9.5rem)' }} className="flex flex-col gap-4">
            <Card>
              <div className="flex items-center justify-between pr-4">
                <div className="flex items-end gap-6 p-4">
                  <div className="flex flex-col items-start gap-1">
                    <CalendarCurrentDate />

                    <div className="flex gap-2">
                      <CalendarPrevTrigger>
                        <ChevronLeft size={16} />
                        <span className="sr-only">Previous</span>
                      </CalendarPrevTrigger>

                      <CalendarTodayTrigger>Hoje</CalendarTodayTrigger>

                      <CalendarNextTrigger>
                        <ChevronRight size={16} />
                        <span className="sr-only">Next</span>
                      </CalendarNextTrigger>
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-200 dark:border-slate-800">
                    <CalendarViewTrigger className="aria-[current=true]:bg-accent" view="day">
                      Dia
                    </CalendarViewTrigger>
                    <CalendarViewTrigger view="week" className="aria-[current=true]:bg-accent">
                      Semana
                    </CalendarViewTrigger>
                    <CalendarViewTrigger view="month" className="aria-[current=true]:bg-accent">
                      Mês
                    </CalendarViewTrigger>
                  </div>
                </div>

                <Button
                  variant="primary"
                  onClick={handleSetScheduling}
                  className="w-56 bg-nort-primary hover:bg-nort-primary hover:brightness-90"
                  lefIcon={<CalendarDays className="mr-3" />}
                  label="Agendar"
                />
              </div>
            </Card>

            <Card>
              <div style={{ height: 'calc(100vh - 16.4rem)' }} className="flex-1 p-8">
                <CalendarDayView />
                <CalendarWeekView />
                <CalendarMonthView />
              </div>
            </Card>
          </div>
        </Calendar>
      </div>

      <ModalScheduling
        data={modalSchedule.data}
        isVisible={modalSchedule.isVisible}
        onClose={() =>
          setModalSchedule({
            ...modalSchedule,
            isVisible: false,
          })
        }
      />
    </>
  );
}
