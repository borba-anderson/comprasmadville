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
    <span className={cn('priority-badge', `priority-${priority}`, className)}>
      {showIcon && <span aria-hidden="true" className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />}
      {config.label}
    </span>
  );
}
