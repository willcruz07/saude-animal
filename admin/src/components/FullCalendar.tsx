'use client';

import { ReactNode, createContext, forwardRef, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';

import { Button } from '@/components/ui/button';

import { dbFirestore } from '@/services/firebase/client-settings';

import { cn, formatFirebaseDateToDate } from '@/lib/utils';

import { ISchedulingDataProps } from '@/app/(authenticated)/agendamento/components/modal-scheduling';
import { ISchedulingProps } from '@/app/(authenticated)/agendamento/types';
import { VariantProps, cva } from 'class-variance-authority';
import {
  Locale,
  addDays,
  addMonths,
  addWeeks,
  addYears,
  differenceInMinutes,
  format,
  getMonth,
  isSameDay,
  isSameHour,
  isSameMonth,
  isToday,
  setHours,
  setMonth,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
  subWeeks,
  subYears,
} from 'date-fns';
import { ptBR } from 'date-fns/locale/pt-BR';
import dayjs from 'dayjs';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

const monthEventVariants = cva('size-2 rounded-full', {
  variants: {
    variant: {
      default: 'bg-primary',
      blue: 'bg-blue-500',
      green: 'bg-green-500',
      pink: 'bg-pink-500',
      purple: 'bg-purple-500',
      yellow: 'bg-yellow-500',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

const dayEventVariants = cva('font-bold border-l-4 rounded p-2 text-xs', {
  variants: {
    variant: {
      default: 'bg-muted/30 text-muted-foreground border-muted',
      blue: 'bg-blue-500/30 text-blue-600 border-blue-500',
      green: 'bg-green-500/30 text-green-600 border-green-500',
      pink: 'bg-pink-500/30 text-pink-600 border-pink-500',
      purple: 'bg-purple-500/30 text-purple-600 border-purple-500',

      Pendente: 'bg-yellow-500/30 text-yellow-600 border-yellow-500',
      Agendado: 'bg-purple-500/30 text-purple-600 border-purple-500',
      Confirmado: 'bg-blue-500/30 text-blue-600 border-blue-500',
      Realizado: 'bg-green-500/30 text-green-600 border-green-500',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

type View = 'day' | 'week' | 'month' | 'year';

type ContextType = {
  view: View;
  setView: (view: View) => void;
  date: Date;
  setDate: (date: Date) => void;
  events: CalendarEvent[];
  locale: Locale;
  setEvents: (date: CalendarEvent[]) => void;
  onChangeView?: (view: View) => void;
  onEventClick?: (event: CalendarEvent) => void;
  onCellClick?: (date: Date, event?: CalendarEvent) => void;
  enableHotkeys?: boolean;
  today: Date;
  disablePastDays?: boolean;
  hideEvents?: boolean;
};

const Context = createContext<ContextType>({} as ContextType);

export type CalendarEvent = {
  id: string;
  start: Date;
  end: Date;
  title: string;
  color?: VariantProps<typeof monthEventVariants>['variant'];
  status?: ISchedulingProps['status'];
  observation?: string;
  unity?: string;
  description?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

type CalendarProps = {
  children?: ReactNode;
  defaultDate?: Date;
  events?: CalendarEvent[];
  view?: View;
  locale?: Locale;
  enableHotkeys?: boolean;
  onChangeView?: (view: View) => void;
  onEventClick?: (event: CalendarEvent) => void;
  onCellClick?: (date: Date, event?: CalendarEvent) => void;
  disablePastDays?: boolean;
  hideEvents?: boolean;
  unity?: string | null;
};

const Calendar = ({
  children,
  defaultDate = new Date(),
  locale = ptBR,
  enableHotkeys = true,
  view: _defaultMode = 'week',
  onEventClick,
  onCellClick,
  events: defaultEvents = [],
  onChangeView,
  disablePastDays = true,
  hideEvents = false,
  unity = null,
}: CalendarProps) => {
  const [mounted, setMounted] = useState(false);
  const [view, setView] = useState<View>(_defaultMode);
  const [date, setDate] = useState(defaultDate);
  const [events, setEvents] = useState<CalendarEvent[]>(defaultEvents);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const startDate = dayjs().subtract(6, 'months').startOf('month').toDate(); // 6 meses atrás
    const endDate = dayjs().add(6, 'months').endOf('month').toDate(); // 6 meses à frente

    const q = query(
      collection(dbFirestore, 'schedule'),
      where('start', '>=', startDate),
      where('start', '<=', endDate),
    );

    const schedulingList = onSnapshot(q, (querySnapShot) => {
      const scheduleDocs: Array<ISchedulingDataProps> = [];

      querySnapShot.forEach((doc) => {
        const schedule = doc.data() as ISchedulingDataProps;
        scheduleDocs.push({
          id: doc.id,
          title: schedule.title,
          description: schedule.description,
          end: formatFirebaseDateToDate(schedule.end),
          start: formatFirebaseDateToDate(schedule.start),
          unity: schedule?.unity ?? 'TERESOPOLIS',
          observation: schedule.observation,
        });
      });

      const normalizeUnity = (value?: string) => String(value ?? '').trim().toLocaleUpperCase();
      const schedulePerUnities = scheduleDocs.filter((e) => {
        if (!unity) return true; // sem filtro

        const selectedUnity = normalizeUnity(unity);
        if (selectedUnity === 'TODOS') return true;

        try {
          const eventUnity = normalizeUnity(e?.unity ?? '');
          return eventUnity === selectedUnity;
        } catch (error) {
          console.error('Erro ao processar unidade:', error);
          return false;
        }
      });

      setEvents(schedulePerUnities);
    });

    return () => schedulingList();
  }, [mounted, unity]);

  const changeView = (view: View) => {
    setView(view);
    onChangeView?.(view);
  };

  useHotkeys('m', () => changeView('month'), {
    enabled: enableHotkeys,
  });

  useHotkeys('w', () => changeView('week'), {
    enabled: enableHotkeys,
  });

  useHotkeys('y', () => changeView('year'), {
    enabled: enableHotkeys,
  });

  useHotkeys('d', () => changeView('day'), {
    enabled: enableHotkeys,
  });

  if (!mounted) {
    return (
      <Context.Provider
        value={{
          view,
          setView,
          date,
          setDate,
          events,
          setEvents,
          locale,
          enableHotkeys,
          onEventClick,
          onCellClick,
          onChangeView,
          today: new Date(),
          disablePastDays,
          hideEvents,
        }}
      >
        <div className="flex h-full w-full items-center justify-center">
          <div className="text-sm text-muted-foreground">Carregando calendário...</div>
        </div>
      </Context.Provider>
    );
  }

  return (
    <Context.Provider
      value={{
        view,
        setView,
        date,
        setDate,
        events,
        setEvents,
        locale,
        enableHotkeys,
        onEventClick,
        onCellClick,
        onChangeView,
        today: new Date(),
        disablePastDays,
        hideEvents,
      }}
    >
      {children}
    </Context.Provider>
  );
};

export const useCalendar = () => useContext(Context);

const CalendarViewTrigger = forwardRef<
  HTMLButtonElement,
  React.HTMLAttributes<HTMLButtonElement> & {
    view: View;
  }
>(({ children, view, ...props }, ref) => {
  const { view: currentView, setView, onChangeView } = useCalendar();

  return (
    <Button
      ref={ref}
      aria-current={currentView === view}
      size="sm"
      variant="ghost"
      {...props}
      onClick={() => {
        setView(view);
        onChangeView?.(view);
      }}
    >
      {children}
    </Button>
  );
});
CalendarViewTrigger.displayName = 'CalendarViewTrigger';

const EventGroup = ({ hour }: { events: CalendarEvent[]; hour: Date }) => {
  const { onCellClick, events, date } = useCalendar();

  return (
    <TooltipProvider>
      <div className="h-14 border-t last:border-b">
        {events
          .filter((event) => isSameHour(event.start, hour))
          .map((event) => {
            const hoursDifference = differenceInMinutes(event.end, event.start) / 60;
            const startPosition = event.start.getMinutes() / 60;

            return (
              <Tooltip key={event.id}>
                <TooltipTrigger asChild>
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      onCellClick && onCellClick(date, event);
                    }}
                    className={`overflow-hidden ${cn('relative', dayEventVariants({ variant: event.status }))} cursor-pointer transition-all hover:border-b-2 hover:border-r-2 hover:border-t-2 hover:brightness-90`}
                    style={{
                      top: `${startPosition * 100}%`,
                      height: `${hoursDifference * 100}%`,
                    }}
                  >
                    <div className="flex flex-col gap-1">
                      <span className="block overflow-hidden text-ellipsis text-nowrap text-sm">
                        {event.description}
                      </span>
                      <span className="text-xs font-light">{`${dayjs(event.start).format('HH:mm')} - ${dayjs(event.end).format('HH:mm')}`}</span>
                    </div>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <div className="flex flex-col gap-2">
                    <span className="text-base">{`${event.title}`}</span>
                    <div className="flex flex-col gap-1">
                      <span className="text-sm">{`Descrição: ${event.description}`}</span>
                      <span className="text-sm">{`Status: ${event.status}`}</span>
                    </div>

                    {/* <div className="flex flex-col gap-1">
                      <span className="text-sm">{`Paciente: ${event?.patient?.name ?? 'Não informado'} `}</span>
                      <span className="text-sm">{`Telefone: ${event?.patient?.phone ?? formattedPhone(event?.patient?.phone ?? '') ?? 'Não informado'}`}</span>
                    </div> */}

                    <div className="flex flex-col gap-1">
                      <span className="text-sm">{`Observação: ${event.observation}`}</span>
                    </div>
                  </div>
                </TooltipContent>
              </Tooltip>
            );
          })}
      </div>
    </TooltipProvider>
  );
};

const CalendarDayView = () => {
  const { view, events, date, onCellClick } = useCalendar();

  if (view !== 'day') return null;

  const hours = [...Array(12)].map((_, i) => setHours(date, i + 8));

  return (
    <div className="relative flex h-full overflow-auto pt-2">
      <TimeTable />
      <div className="flex-1">
        {hours.map((hour) => (
          <div
            key={hour.toString()}
            className="h-14 cursor-pointer border-t last:border-b hover:bg-slate-50"
            onClick={() => {
              const hasEvents = events.some((event) => {
                const eventStart = new Date(event.start);
                const eventEnd = new Date(event.end);
                const cellHour = new Date(hour);

                return cellHour >= eventStart && cellHour < eventEnd;
              });

              if (!hasEvents) {
                onCellClick?.(hour);
              }
            }}
          >
            <EventGroup hour={hour} events={events} />
          </div>
        ))}
      </div>
    </div>
  );
};

const CalendarWeekView = () => {
  const { view, date, locale, events, onCellClick } = useCalendar();

  const weekDates = useMemo(() => {
    const start = startOfWeek(date, { weekStartsOn: 0 });
    const weekDates = [];

    for (let i = 0; i < 7; i++) {
      const day = addDays(start, i);
      const hours = [...Array(12)].map((_, i) => setHours(day, i + 8));
      weekDates.push(hours);
    }

    return weekDates;
  }, [date]);

  const headerDays = useMemo(() => {
    const daysOfWeek = [];
    for (let i = 0; i < 7; i++) {
      const result = addDays(startOfWeek(date, { weekStartsOn: 0 }), i);
      daysOfWeek.push(result);
    }
    return daysOfWeek;
  }, [date]);

  if (view !== 'week') return null;

  return (
    <div className="relative flex h-full flex-col overflow-y-auto md:overflow-x-hidden">
      <div className="sticky top-0 z-10 mb-3 flex border-b bg-card">
        <div className="w-12"></div>
        {headerDays.map((date, i) => (
          <div
            key={date.toString()}
            className={cn(
              'flex flex-1 flex-col items-center justify-center border-l p-2 text-xs font-medium text-muted-foreground first:border-l-0 sm:text-sm',
              [0, 6].includes(i) && 'bg-muted/50',
            )}
          >
            <span className="hidden sm:block">{format(date, 'EEEE', { locale })}</span>
            <span className="block sm:hidden">{format(date, 'EEE', { locale })}</span>
            <span className="text-lg font-bold text-foreground">{format(date, 'd')}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-1">
        <div className="w-fit">
          <TimeTable />
        </div>
        <div className="grid flex-1 grid-cols-7">
          {weekDates.map((hours, i) => {
            return (
              <div
                className={cn(
                  'h-full border-l text-sm text-muted-foreground first:border-l-0',
                  [0, 6].includes(i) && 'bg-muted/50',
                )}
                key={hours[0].toString()}
              >
                {hours.map((hour) => {
                  return (
                    <div
                      key={hour.toString()}
                      className="h-14 cursor-pointer border-t last:border-b hover:bg-slate-50"
                      onClick={() => {
                        const hasEvents = events.some((event) => {
                          const eventStart = new Date(event.start);
                          const eventEnd = new Date(event.end);
                          const cellHour = new Date(hour);

                          return cellHour >= eventStart && cellHour < eventEnd;
                        });

                        if (!hasEvents) {
                          onCellClick?.(hour);
                        }
                      }}
                    >
                      <EventGroup hour={hour} events={events} />
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const CalendarMonthView = () => {
  const { view, events, date, onCellClick, disablePastDays, hideEvents, locale } = useCalendar();

  if (view !== 'month') return null;

  const monthDates = getDaysInMonth(date);

  return (
    <div className="flex h-full flex-col">
      <div className="grid grid-cols-7 gap-px border-b border-slate-200 p-px text-xs font-medium text-slate-600 sm:text-sm">
        {generateWeekdays(locale).map((day) => (
          <div key={day} className="p-2 text-center">
            {day}
          </div>
        ))}
      </div>

      <div className="grid flex-1 auto-rows-fr grid-cols-7 gap-px overflow-hidden p-px">
        {monthDates.map((_date) => {
          const currentEvents = events.filter((event) => isSameDay(event.start, _date));
          const isPastDay = disablePastDays && dayjs(_date).isBefore(dayjs(), 'day');
          const isCurrentMonth = isSameMonth(date, _date);
          // Permitir clique em qualquer dia visível, exceto dias passados se disablePastDays estiver ativo
          const isDisabled = isPastDay;

          return (
            <div
              className={cn(
                'cursor-pointer overflow-auto border border-slate-200 p-1 text-xs text-slate-600 hover:bg-slate-50 sm:p-2 sm:text-sm',
                !isCurrentMonth && 'text-slate-300',
                isPastDay && 'cursor-not-allowed bg-slate-100 text-slate-400 hover:bg-slate-100',
              )}
              key={_date.toString()}
              onClick={() => !isDisabled && onCellClick?.(_date)}
            >
              <span
                className={cn(
                  'sticky top-0 mb-1 grid h-5 w-5 cursor-pointer place-items-center rounded-full text-xs font-semibold sm:h-6 sm:w-6 sm:text-sm',
                  isToday(_date) &&
                    'h-6 w-6 border-2 border-nort-secondary bg-nort-primary text-xs font-bold text-white sm:h-8 sm:w-8 sm:text-base',
                )}
              >
                {format(_date, 'd')}
              </span>

              {!hideEvents &&
                currentEvents.map((event) => {
                  const getStatusBgColor = (status?: string) => {
                    switch (status) {
                      case 'Pendente':
                        return 'bg-yellow-500';
                      case 'Agendado':
                        return 'bg-purple-500';
                      case 'Confirmado':
                        return 'bg-blue-500';
                      case 'Realizado':
                        return 'bg-green-500';
                      default:
                        return 'bg-primary';
                    }
                  };

                  return (
                    <Tooltip key={event.id}>
                      <TooltipTrigger asChild>
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            onCellClick && onCellClick(_date, event);
                          }}
                          className="flex cursor-pointer items-center gap-1 rounded px-1 text-xs hover:bg-slate-100 sm:text-sm"
                        >
                          <div className={cn('size-2 shrink-0 rounded-full', getStatusBgColor(event.status))}></div>
                          <span className="flex-1 truncate text-xs sm:text-sm">{event.title}</span>
                          <time className="hidden text-xs tabular-nums text-slate-400 sm:block">
                            {format(event.start, 'HH:mm')}
                          </time>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        <div className="flex flex-col gap-2">
                          <span className="text-base">{`${event.title}`}</span>
                          <div className="flex flex-col gap-1">
                            <span className="text-sm">{`Descrição: ${event.description}`}</span>
                            <span className="text-sm">{`Status: ${event.status}`}</span>
                          </div>

                          {/* <div className="flex flex-col gap-1">
                            <span className="text-sm">{`Paciente: ${event?.patient?.name ?? 'Não informado'} `}</span>
                            <span className="text-sm">{`Telefone: ${event?.patient?.phone ?? formattedPhone(event?.patient?.phone ?? '') ?? 'Não informado'}`}</span>
                          </div> */}

                          <div className="flex flex-col gap-1">
                            <span className="text-sm">{`Observação: ${event.observation}`}</span>
                          </div>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const CalendarYearView = () => {
  const { view, date, today, locale } = useCalendar();

  const months = useMemo(() => {
    if (!view) {
      return [];
    }

    return Array.from({ length: 12 }).map((_, i) => {
      return getDaysInMonth(setMonth(date, i));
    });
  }, [date, view]);

  const weekDays = useMemo(() => generateWeekdays(locale), [locale]);

  if (view !== 'year') return null;

  return (
    <div className="grid h-full grid-cols-4 gap-10 overflow-auto">
      {months.map((days, i) => (
        <div key={days[0].toString()}>
          <span className="text-xl">{i + 1}</span>

          <div className="my-5 grid grid-cols-7 gap-2">
            {weekDays.map((day) => (
              <div key={day} className="text-center text-xs text-muted-foreground">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-x-2 text-center text-xs tabular-nums">
            {days.map((_date) => {
              return (
                <div key={_date.toString()} className={cn(getMonth(_date) !== i && 'text-muted-foreground')}>
                  <div
                    className={cn(
                      'grid aspect-square size-full place-content-center tabular-nums',
                      isSameDay(today, _date) &&
                        getMonth(_date) === i &&
                        'rounded-full bg-primary text-primary-foreground',
                    )}
                  >
                    {format(_date, 'd')}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

const CalendarNextTrigger = forwardRef<HTMLButtonElement, React.HTMLAttributes<HTMLButtonElement>>(
  ({ children, onClick, ...props }, ref) => {
    const { date, setDate, view, enableHotkeys } = useCalendar();

    const next = useCallback(() => {
      if (view === 'day') {
        setDate(addDays(date, 1));
      } else if (view === 'week') {
        setDate(addWeeks(date, 1));
      } else if (view === 'month') {
        setDate(addMonths(date, 1));
      } else if (view === 'year') {
        setDate(addYears(date, 1));
      }
    }, [date, view, setDate]);

    useHotkeys('ArrowRight', () => next(), {
      enabled: enableHotkeys,
    });

    return (
      <Button
        size="sm"
        variant="outline"
        ref={ref}
        className="h-8 w-8 p-0 sm:h-9 sm:w-auto sm:px-3"
        {...props}
        onClick={(e) => {
          next();
          onClick?.(e);
        }}
      >
        <span className="hidden sm:inline">{children}</span>
        <ChevronRight className="h-4 w-4 sm:hidden" />
      </Button>
    );
  },
);
CalendarNextTrigger.displayName = 'CalendarNextTrigger';

const CalendarPrevTrigger = forwardRef<HTMLButtonElement, React.HTMLAttributes<HTMLButtonElement>>(
  ({ children, onClick, ...props }, ref) => {
    const { date, setDate, view, enableHotkeys } = useCalendar();

    const prev = useCallback(() => {
      if (view === 'day') {
        setDate(subDays(date, 1));
      } else if (view === 'week') {
        setDate(subWeeks(date, 1));
      } else if (view === 'month') {
        setDate(subMonths(date, 1));
      } else if (view === 'year') {
        setDate(subYears(date, 1));
      }
    }, [date, view, setDate]);

    useHotkeys('ArrowLeft', () => prev(), {
      enabled: enableHotkeys,
    });

    return (
      <Button
        size="sm"
        variant="outline"
        ref={ref}
        className="h-8 w-8 p-0 sm:h-9 sm:w-auto sm:px-3"
        {...props}
        onClick={(e) => {
          prev();
          onClick?.(e);
        }}
      >
        <span className="hidden sm:inline">{children}</span>
        <ChevronLeft className="h-4 w-4 sm:hidden" />
      </Button>
    );
  },
);
CalendarPrevTrigger.displayName = 'CalendarPrevTrigger';

const CalendarTodayTrigger = forwardRef<HTMLButtonElement, React.HTMLAttributes<HTMLButtonElement>>(
  ({ children, onClick, ...props }, ref) => {
    const { setDate, enableHotkeys, today } = useCalendar();

    useHotkeys('t', () => jumpToToday(), {
      enabled: enableHotkeys,
    });

    const jumpToToday = useCallback(() => {
      setDate(today);
    }, [today, setDate]);

    return (
      <Button
        variant="outline"
        size={'sm'}
        ref={ref}
        className="h-8 px-2 text-xs sm:h-9 sm:px-3 sm:text-sm"
        {...props}
        onClick={(e) => {
          jumpToToday();
          onClick?.(e);
        }}
      >
        {children}
      </Button>
    );
  },
);
CalendarTodayTrigger.displayName = 'CalendarTodayTrigger';

const CalendarCurrentDate = () => {
  const { date, view } = useCalendar();

  const label = format(date, view === 'day' ? 'dd - MMMM - yyyy' : 'MMMM - yyyy', { locale: ptBR });

  return (
    <time dateTime={date.toISOString()} className="text-xs font-semibold tabular-nums sm:text-sm">
      {`${label.toLocaleUpperCase()}`}
    </time>
  );
};

const TimeTable = () => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 60000); // Atualiza a cada minuto

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-12 pr-2">
      {Array.from(Array(12).keys()).map((hour) => {
        const hours = hour + 8;
        return (
          <div className="relative h-14 text-right text-xs text-muted-foreground/50 last:h-0" key={hours}>
            {now.getHours() === hours && (
              <div
                className="z- absolute left-full h-[2px] w-dvw translate-x-2 bg-nort-primary"
                style={{
                  top: `${(now.getMinutes() / 60) * 100}%`,
                }}
              >
                <div className="absolute left-0 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-nort-primary"></div>
              </div>
            )}
            <p className="top-0 -translate-y-1/2">{hours === 24 ? 0 : hours}:00</p>
          </div>
        );
      })}
    </div>
  );
};

const getDaysInMonth = (date: Date) => {
  const startOfMonthDate = startOfMonth(date);
  const startOfWeekForMonth = startOfWeek(startOfMonthDate, {
    weekStartsOn: 0,
  });

  let currentDate = startOfWeekForMonth;
  const calendar = [];

  while (calendar.length < 42) {
    calendar.push(new Date(currentDate));
    currentDate = addDays(currentDate, 1);
  }

  return calendar;
};

const generateWeekdays = (locale: Locale) => {
  const daysOfWeek = [];
  for (let i = 0; i < 7; i++) {
    const date = addDays(startOfWeek(new Date(), { weekStartsOn: 0 }), i);
    const day = format(date, 'EEEEEEE', { locale }).split('-')[0];
    daysOfWeek.push(day.charAt(0).toLocaleUpperCase() + day.slice(1));
  }
  return daysOfWeek;
};

export {
  Calendar,
  CalendarCurrentDate,
  CalendarDayView,
  CalendarMonthView,
  CalendarNextTrigger,
  CalendarPrevTrigger,
  CalendarTodayTrigger,
  CalendarViewTrigger,
  CalendarWeekView,
  CalendarYearView,
};
