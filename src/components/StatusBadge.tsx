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
        'status-badge gap-1.5 whitespace-nowrap',
        `status-${status}`,
        className
      )}
    >
      {showIcon && <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />}
      {config.label}
    </span>
  );
}
