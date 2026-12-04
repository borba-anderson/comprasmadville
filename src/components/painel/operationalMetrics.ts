import type { Requisicao } from '@/types';
import { aggregateEconomia } from '@/lib/procurementMetrics';
import { calculateSLA, getSLAStatus } from './hooks/useSLA';

export const isOpenRequest = (r: Requisicao) => !['recebido', 'rejeitado', 'cancelado'].includes(r.status);
export const hasNoBuyer = (r: Requisicao) => !r.comprador_id && !r.comprador_nome?.trim();
export function deliveryDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}
export function operationalMetrics(reqs: Requisicao[], now = new Date()) {
  const open = reqs.filter(isOpenRequest);
  const tracked = open.filter(r => r.aprovado_em || r.previsao_entrega);
  const negotiation = open.filter(r => ['aprovado', 'cotando'].includes(r.status));
  const priced = negotiation.filter(r => r.valor_orcado != null && r.valor_orcado > 0);
  const completedDays = reqs.flatMap(r => {
    if (r.status !== 'recebido' || !r.recebido_em || !r.created_at) return [];
    const days = (new Date(r.recebido_em).getTime() - new Date(r.created_at).getTime()) / 86400000;
    return Number.isFinite(days) && days >= 0 ? [days] : [];
  });
  return {
    open: open.length,
    unassigned: open.filter(hasNoBuyer).length,
    sla: tracked.length ? tracked.filter(r => getSLAStatus(calculateSLA(r, now)) === 'critical').length : null,
    slaSamples: tracked.length,
    negotiation: priced.length ? priced.reduce((sum,r) => sum + (r.valor_orcado ?? 0), 0) : null,
    negotiationSamples: priced.length,
    negotiationMissing: negotiation.length - priced.length,
    leadTime: completedDays.length ? completedDays.reduce((a,b) => a+b,0) / completedDays.length : null,
    leadSamples: completedDays.length,
    saving: aggregateEconomia(reqs),
  };
}
export const OPERATIONAL_VIEWS = [
  { id: 'minhasRequisicoes', label: 'Minhas requisições' },
  { id: 'semComprador', label: 'Sem comprador' },
  { id: 'prioridadesAltas', label: 'Prioridade alta' },
  { id: 'slaVencido', label: 'SLA vencido' },
  { id: 'entregasPrevistas', label: 'Entregas previstas' },
] as const;
export function matchesOperationalView(r: Requisicao, view: string, email?: string, now = new Date()) {
  switch(view) {
    case 'minhasRequisicoes': return !!email && r.solicitante_email.toLowerCase() === email.toLowerCase();
    case 'semComprador': return isOpenRequest(r) && hasNoBuyer(r);
    case 'prioridadesAltas': return isOpenRequest(r) && r.prioridade === 'ALTA';
    case 'slaVencido': return isOpenRequest(r) && getSLAStatus(calculateSLA(r, now)) === 'critical';
    case 'entregasPrevistas': {
      const today = new Date(now); today.setHours(0,0,0,0);
      return isOpenRequest(r) && !!r.previsao_entrega && deliveryDate(r.previsao_entrega) >= today;
    }
    default: return true;
  }
}
