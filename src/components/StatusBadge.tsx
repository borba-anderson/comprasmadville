import { cn } from '@/lib/utils';
import { RequisicaoStatus, STATUS_CONFIG } from '@/types';

interface StatusBadgeProps {
  status: RequisicaoStatus;
  className?: string;
  showIcon?: boolean;
}



export function StatusBadge({ status, className, showIcon = true }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  
  return (
    <span 
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium gap-1.5 whitespace-nowrap',
        status === 'pendente' ? 'bg-status-pendente-bg text-status-pendente border-status-pendente/20' : status === 'em_analise' ? 'bg-status-em-analise-bg text-status-em-analise border-status-em-analise/20' : status === 'cotando' ? 'bg-status-cotando-bg text-status-cotando border-status-cotando/20' : status === 'comprado' ? 'bg-status-comprado-bg text-status-comprado border-status-comprado/20' : ['rejeitado','cancelado'].includes(status) ? 'bg-status-rejeitado-bg text-status-rejeitado border-status-rejeitado/20' : 'bg-status-aprovado-bg text-status-aprovado border-status-aprovado/20',
        className
      )}
    >
      {showIcon && <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />}
      {config.label}
    </span>
  );
}
