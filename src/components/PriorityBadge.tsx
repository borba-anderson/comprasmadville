import { cn } from '@/lib/utils';
import { RequisicaoPrioridade, PRIORIDADE_CONFIG } from '@/types';

interface PriorityBadgeProps {
  priority: RequisicaoPrioridade;
  className?: string;
  showIcon?: boolean;
}

export function PriorityBadge({ priority, className, showIcon = true }: PriorityBadgeProps) {
  const config = PRIORIDADE_CONFIG[priority];
  
  return (
    <span className={cn('inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap', priority === 'ALTA' ? 'bg-priority-alta-bg text-priority-alta border-priority-alta/20' : priority === 'MEDIA' ? 'bg-priority-media-bg text-priority-media border-priority-media/20' : 'bg-priority-baixa-bg text-priority-baixa border-priority-baixa/20', className)}>
      {showIcon && <span aria-hidden="true" className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />}
      {config.label}
    </span>
  );
}
