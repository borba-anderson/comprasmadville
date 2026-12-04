import { useMemo } from 'react';
import { Clock, Activity, UserRound, Handshake, Timer, PiggyBank } from 'lucide-react';
import type { Requisicao } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { operationalMetrics } from './operationalMetrics';

export function OperationalIndicators({ requests, loading }: { requests: Requisicao[]; loading: boolean }) {
  const m = useMemo(() => operationalMetrics(requests), [requests]);
  const money = (value: number | null) => value === null ? 'Indisponível' : value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const items = [
    { label: 'Requisições abertas', value: String(m.open), icon: Activity, hint: 'Exclui recebidas, rejeitadas e canceladas.' },
    { label: 'SLA vencido', value: m.sla === null ? 'Indisponível' : String(m.sla), icon: Clock, hint: `SLA crítico conforme as regras existentes. ${m.slaSamples} requisições com datas registradas.` },
    { label: 'Sem comprador', value: String(m.unassigned), icon: UserRound, hint: 'Requisições abertas sem comprador atribuído (nome e identificação).' },
    { label: 'Em negociação', value: money(m.negotiation), icon: Handshake, hint: `Soma do valor orçado em Aprovado e Cotando. ${m.negotiationSamples} registros com valor; ${m.negotiationMissing} sem orçamento.` },
    { label: 'Lead time', value: m.leadTime === null ? 'Indisponível' : `${m.leadTime.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} dias`, icon: Timer, hint: `Média entre criação e recebimento das requisições recebidas. ${m.leadSamples} amostras válidas.` },
    { label: 'Saving realizado', value: m.saving.totalRegistros ? money(m.saving.economiaTotal) : 'Indisponível', icon: PiggyBank, hint: `Orçado menos pago nas compras efetivadas com ambos os valores positivos. ${m.saving.totalRegistros} registros completos.` },
  ];
  return <section aria-label="Indicadores operacionais" className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 border-y border-border divide-x divide-border mb-4">
    {items.map(({ label, value, icon: Icon, hint }) => <Tooltip key={label}>
      <TooltipTrigger asChild><div tabIndex={0} className="min-w-0 px-3 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <div className="flex items-start gap-2 text-xs font-medium text-muted-foreground min-h-8"><Icon className="h-3.5 w-3.5 shrink-0 text-primary" /><span>{label}</span></div>
        <div className="mt-1 text-lg font-semibold tabular-nums break-words">{loading ? <Skeleton className="h-6 w-20" /> : value}</div>
      </div></TooltipTrigger><TooltipContent className="max-w-72"><p>{hint}</p></TooltipContent>
    </Tooltip>)}
  </section>;
}
