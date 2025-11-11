'use client';

import { useEffect, useState } from 'react';

import { MetricCard } from '@/components/MetricCard';
import { AppointmentsTrendChart } from '@/components/AppointmentsTrendChart';
import { AppointmentStatusChart } from '@/components/AppointmentStatusChart';
import { ServiceTypeChart } from '@/components/ServiceTypeChart';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import { useVetDashboardMetrics } from '@/hook/useVetDashboardMetrics';
import { useCustomer } from '@/store/useCustomers';
import { ShoppingCart, Clock, CheckCircle, TrendingUp, Users, Calendar } from 'lucide-react';

type PeriodFilter = 'today' | 'week' | 'month';

export default function Dashboard() {
  const { customers, startListenerCostumers } = useCustomer();
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodFilter>('today');

  const metrics = useVetDashboardMetrics();

  useEffect(() => {
    const unsubscribeCustomers = startListenerCostumers();
    return () => {
      if (unsubscribeCustomers) unsubscribeCustomers();
    };
  }, [startListenerCostumers]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const getPeriodAppointments = () => {
    switch (selectedPeriod) {
      case 'today':
        return metrics.todayAppointments;
      case 'week':
        return metrics.weekAppointments;
      case 'month':
        return metrics.monthAppointments;
      default:
        return metrics.todayAppointments;
    }
  };

  const getPeriodLabel = () => {
    switch (selectedPeriod) {
      case 'today':
        return 'hoje';
      case 'week':
        return 'esta semana';
      case 'month':
        return 'este mês';
      default:
        return 'hoje';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Visão geral do seu atendimento pet</p>
        </div>

        <div className="flex gap-2">
          <Button
            variant={selectedPeriod === 'today' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedPeriod('today')}
          >
            Hoje
          </Button>
          <Button
            variant={selectedPeriod === 'week' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedPeriod('week')}
          >
            Semana
          </Button>
          <Button
            variant={selectedPeriod === 'month' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedPeriod('month')}
          >
            Mês
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title={`Atendimentos ${getPeriodLabel()}`}
          value={getPeriodAppointments()}
          subtitle={`${selectedPeriod === 'today' ? metrics.todayAppointments : metrics.totalAppointments} atendimentos`}
          icon={Calendar}
          color="green"
        />

        <MetricCard
          title="Agendamentos Pendentes"
          value={metrics.pendingAppointments}
          subtitle="Aguardando atendimento"
          icon={Clock}
          color="yellow"
        />

        <MetricCard
          title="Atendimentos Concluídos"
          value={metrics.completedAppointments}
          subtitle="Finalizados hoje"
          icon={CheckCircle}
          color="green"
        />

        <MetricCard
          title="Raça Mais Atendida"
          value={metrics.topBreeds[0]?.breed ?? '-'}
          subtitle={metrics.topBreeds[0] ? `${metrics.topBreeds[0].count} no período` : undefined}
          icon={TrendingUp}
          color="blue"
        />
      </div>

      {/* Métricas Secundárias */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <MetricCard
          title="Espécies Atendidas"
          value={Object.values(metrics.speciesCounts).filter((v) => v > 0).length}
          subtitle="Espécies com atendimentos"
          icon={ShoppingCart}
          color="purple"
        />

        <MetricCard
          title="Total de Tutores"
          value={customers.length}
          subtitle="Tutores cadastrados"
          icon={Users}
          color="blue"
        />

        <MetricCard
          title="Total de Atendimentos"
          value={metrics.totalAppointments}
          subtitle="Todos os atendimentos"
          icon={Calendar}
          color="orange"
        />
      </div>

      {/* Gráficos */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Evolução de Atendimentos */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Evolução de Atendimentos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AppointmentsTrendChart data={metrics.appointmentsTrend} height={250} />
          </CardContent>
        </Card>

        {/* Status dos Atendimentos */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Status dos Atendimentos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AppointmentStatusChart data={metrics.appointmentsByStatus} height={250} />
          </CardContent>
        </Card>
      </div>

      {/* Tipos de Atendimento */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Tipos de Atendimentos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ServiceTypeChart data={metrics.appointmentsByType} height={200} />
          </CardContent>
        </Card>

        {/* Resumo Rápido */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Resumo Rápido</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Atendimentos Hoje</span>
                  <Badge variant="outline">{metrics.todayAppointments}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Em Atendimento</span>
                  <Badge variant="secondary">{metrics.appointmentsByStatus.IN_PROGRESS}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Agendados</span>
                  <Badge variant="secondary">{metrics.appointmentsByStatus.SCHEDULED}</Badge>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Cães</span>
                  <Badge variant="outline">{metrics.speciesCounts.DOG}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Gatos</span>
                  <Badge variant="outline">{metrics.speciesCounts.CAT}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Cancelados</span>
                  <Badge variant="destructive">{metrics.appointmentsByStatus.CANCELLED}</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
