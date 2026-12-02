import { useMemo } from 'react';
import { Requisicao } from '@/types';
import {
  DollarSign,
  PiggyBank,
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  Gauge,
  Target,
  Wallet,
} from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  aggregateEconomia,
  aggregateGasto,
  getValorPago,
  AVOIDED_STATUSES,
  METRIC_TOOLTIPS,
} from '@/lib/procurementMetrics';
import { MetricTooltip } from './MetricTooltip';

interface ExecutiveKPIsProps {
  requisicoes: Requisicao[];
  previousPeriod: Requisicao[];
}

type TrafficLight = 'green' | 'yellow' | 'red';

interface KPIData {
  title: string;
  value: string;
  fullValue?: string;
  target?: string;
  targetLabel?: string;
  trend?: number;
  trendInverted?: boolean;
  status: TrafficLight;
  icon: React.ElementType;
  description: string;
  tooltipKey?: keyof typeof METRIC_TOOLTIPS;
}

const STATUS_COLORS: Record<TrafficLight, { dot: string; bg: string; text: string; ring: string }> = {
  green: { dot: 'bg-success', bg: 'bg-success/10', text: 'text-success', ring: 'ring-success/20' },
  yellow: { dot: 'bg-warning', bg: 'bg-warning/10', text: 'text-warning', ring: 'ring-warning/20' },
  red: { dot: 'bg-destructive', bg: 'bg-destructive/10', text: 'text-destructive', ring: 'ring-destructive/20' },
};

export function ExecutiveKPIs({ requisicoes, previousPeriod }: ExecutiveKPIsProps) {
  const kpis = useMemo<KPIData[]>(() => {
    // ============================================================
    // Métricas centralizadas em src/lib/procurementMetrics.ts
    // - Gasto  = Σ valor pago em compras efetivadas (terminal statuses)
    // - Economia = Σ(orçado − pago) em registros COMPLETOS
    // ============================================================
    const total = requisicoes.length;
    const totalSpend = aggregateGasto(requisicoes);
    const prevTotalSpend = aggregateGasto(previousPeriod);
    const spendTrend = prevTotalSpend > 0 ? ((totalSpend - prevTotalSpend) / prevTotalSpend) * 100 : 0;

    const economiaAgg = aggregateEconomia(requisicoes);
    const totalBudgeted = economiaAgg.totalOrcado;
    const totalNegotiated = economiaAgg.totalPago;
    const savingsRealized = economiaAgg.economiaTotal;
    const savingsPct = economiaAgg.percentualEconomia;

    const avoided = requisicoes.filter(
      (r) => AVOIDED_STATUSES.includes(r.status) && r.valor_orcado && r.valor_orcado > 0,
    );
    const costAvoidance = avoided.reduce((sum, r) => sum + (r.valor_orcado || 0), 0);

    const withPaidValue = requisicoes.filter((r) => getValorPago(r) !== null);
    const managed = withPaidValue.filter((r) => r.fornecedor_nome && r.fornecedor_nome.trim() !== '');
    const spendUnderMgmt = withPaidValue.length > 0 ? (managed.length / withPaidValue.length) * 100 : 0;

    const maverickReqs = withPaidValue.filter((r) => !r.aprovado_em);
    const maverickSpend = maverickReqs.reduce((sum, r) => sum + (getValorPago(r) ?? 0), 0);
    const maverickPct = totalSpend > 0 ? (maverickSpend / totalSpend) * 100 : 0;

    const procROI = savingsRealized > 0 ? savingsRealized / Math.max(totalSpend * 0.03, 1) : 0;

    const completionRate = total > 0 ? (requisicoes.filter((r) => r.status === 'recebido').length / total) * 100 : 0;
    const today = new Date();
    const overdueCount = requisicoes.filter((r) => {
      if (!r.previsao_entrega || ['recebido', 'rejeitado', 'cancelado'].includes(r.status)) return false;
      return new Date(r.previsao_entrega) < today;
    }).length;
    const overdueRate = total > 0 ? (1 - overdueCount / total) * 100 : 100;
    const perfIndex = Math.round((completionRate * 0.3 + Math.min(savingsPct * 2, 30) + spendUnderMgmt * 0.2 + overdueRate * 0.2));

    return [
      {
        title: 'Gasto Total no Período',
        value: formatCompact(totalSpend),
        fullValue: formatFull(totalSpend),
        target: formatCompact(totalBudgeted),
        targetLabel: 'vs Orçamento',
        trend: spendTrend,
        trendInverted: true,
        status: (spendTrend > 10 ? 'red' : spendTrend > 0 ? 'yellow' : 'green') as TrafficLight,
        icon: DollarSign,
        description: 'Gasto total no período analisado',
        tooltipKey: 'gastoTotal',
      },
      {
        title: 'Economia Realizada',
        value: savingsRealized > 0 ? formatCompact(savingsRealized) : '—',
        fullValue: savingsRealized > 0 ? formatFull(savingsRealized) : undefined,
        target: `${savingsPct.toFixed(1)}%`,
        targetLabel: 'do orçado',
        status: (savingsPct >= 10 ? 'green' : savingsPct >= 5 ? 'yellow' : 'red') as TrafficLight,
        icon: PiggyBank,
        description: 'Economia negociada vs orçado',
        tooltipKey: 'economia',
      },
      {
        title: 'Custo Evitado',
        value: costAvoidance > 0 ? formatCompact(costAvoidance) : '—',
        fullValue: costAvoidance > 0 ? formatFull(costAvoidance) : undefined,
        target: `${avoided.length} itens`,
        targetLabel: 'evitados',
        status: (costAvoidance > 0 ? 'green' : 'yellow') as TrafficLight,
        icon: ShieldCheck,
        description: 'Custo evitado (rejeitados/cancelados)',
        tooltipKey: 'custoEvitado',
      },
      {
        title: 'Compras Gerenciadas',
        value: `${spendUnderMgmt.toFixed(0)}%`,
        target: '100%',
        targetLabel: 'meta',
        status: (spendUnderMgmt >= 80 ? 'green' : spendUnderMgmt >= 50 ? 'yellow' : 'red') as TrafficLight,
        icon: Target,
        description: 'Compras com fornecedor atribuído',
      },
      {
        title: 'Compras Sem Política',
        value: `${maverickPct.toFixed(1)}%`,
        fullValue: maverickSpend > 0 ? formatFull(maverickSpend) : undefined,
        target: '< 5%',
        targetLabel: 'meta',
        status: (maverickPct <= 5 ? 'green' : maverickPct <= 15 ? 'yellow' : 'red') as TrafficLight,
        icon: Wallet,
        description: 'Compras sem aprovação formal',
      },
      {
        title: 'ROI de Compras',
        value: `${procROI.toFixed(1)}x`,
        target: '> 3x',
        targetLabel: 'meta',
        status: (procROI >= 3 ? 'green' : procROI >= 1.5 ? 'yellow' : 'red') as TrafficLight,
        icon: TrendingUp,
        description: 'Retorno sobre custo de procurement',
      },
      {
        title: 'Capital de Giro',
        value: formatCompact(totalSpend - totalNegotiated),
        target: formatCompact(totalBudgeted - totalSpend),
        targetLabel: 'disponível',
        status: (totalSpend <= totalBudgeted * 0.9 ? 'green' : totalSpend <= totalBudgeted ? 'yellow' : 'red') as TrafficLight,
        icon: DollarSign,
        description: 'Impacto no capital de giro',
      },
      {
        title: 'Índice de Performance',
        value: `${perfIndex}`,
        target: '> 70',
        targetLabel: 'meta',
        status: (perfIndex >= 70 ? 'green' : perfIndex >= 50 ? 'yellow' : 'red') as TrafficLight,
        icon: Gauge,
        description: 'Score composto de performance',
      },
    ];
  }, [requisicoes, previousPeriod]);

  return (
    <TooltipProvider>
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
            <Gauge className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-semibold tracking-normal">Visão Executiva de Compras</h3>
            <p className="text-sm text-muted-foreground">Indicadores calculados a partir das requisições do período</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {kpis.slice(0, 4).map((kpi) => {
            const Icon = kpi.icon;
            const colors = STATUS_COLORS[kpi.status];

            return (
              <Tooltip key={kpi.title}>
                <TooltipTrigger asChild>
                  <div className="relative min-w-0 bg-card rounded-lg border border-border p-5 hover:border-border transition-all duration-200 cursor-default overflow-hidden shadow-elegant-sm">
                    <div className={`absolute top-0 left-0 bottom-0 w-[3px] ${colors.dot}`} />

                    <div className="flex items-start justify-between mb-4 pl-1">
                      <div className={`w-9 h-9 ${colors.bg} rounded-lg flex items-center justify-center`}>
                        <Icon className={`w-4 h-4 ${colors.text}`} />
                      </div>
                      <div className={`w-2 h-2 rounded-full ${colors.dot}`} />
                    </div>

                    <p className="text-2xl font-semibold tracking-normal num-tabular leading-none text-foreground pl-1" title={kpi.fullValue}>
                      {kpi.value}
                    </p>
                    <div className="flex items-start gap-1.5 mt-2 pl-1 min-h-10">
                      <p className="text-sm font-medium leading-5 text-muted-foreground break-words">{kpi.title}</p>
                      {kpi.tooltipKey && <MetricTooltip {...METRIC_TOOLTIPS[kpi.tooltipKey]} />}
                    </div>

                    {kpi.target && (
                      <div className="flex items-center gap-1.5 mt-3 pl-1">
                        <span className="text-[10px] text-muted-foreground">{kpi.targetLabel}:</span>
                        <span className="text-[10px] font-semibold text-muted-foreground">{kpi.target}</span>
                      </div>
                    )}

                    {kpi.trend !== undefined && kpi.trend !== 0 && (
                      <div className="flex items-center gap-1 mt-1.5">
                        {kpi.trend > 0 ? (
                          <TrendingUp className="w-3 h-3 text-muted-foreground" />
                        ) : (
                          <TrendingDown className="w-3 h-3 text-muted-foreground" />
                        )}
                        <span className={`text-[10px] font-semibold ${
                          kpi.trendInverted
                            ? (kpi.trend < 0 ? 'text-success' : 'text-destructive')
                            : (kpi.trend > 0 ? 'text-success' : 'text-destructive')
                        }`}>
                          {kpi.trend > 0 ? '+' : ''}{kpi.trend.toFixed(1)}%
                        </span>
                      </div>
                    )}
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{kpi.description}</p>
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      </div>
    </TooltipProvider>
  );
}

function formatCompact(value: number): string {
  if (Math.abs(value) >= 1000000) return `R$ ${(value / 1000000).toFixed(2).replace('.', ',')}M`;
  if (Math.abs(value) >= 1000) return `R$ ${(value / 1000).toFixed(1).replace('.', ',')}k`;
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatFull(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
