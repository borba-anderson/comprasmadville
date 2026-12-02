import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface StatsCardProps {
  title: string;
  value: number | string;
  icon?: LucideIcon;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
  trend?: number;
  loading?: boolean;
}

const variants = {
  default: 'bg-card',
  primary: 'bg-card',
  success: 'bg-card',
  warning: 'bg-card',
  danger: 'bg-card',
  info: 'bg-card',
};

const iconVariants = {
  default: 'bg-[hsl(var(--surface-3))] text-muted-foreground',
  primary: 'bg-primary/10 text-primary',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-destructive/10 text-destructive',
  info: 'bg-info/10 text-info',
};

const textVariants = {
  default: 'text-foreground',
  primary: 'text-foreground',
  success: 'text-foreground',
  warning: 'text-foreground',
  danger: 'text-foreground',
  info: 'text-foreground',
};

const accentBar = {
  default: 'bg-border',
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-destructive',
  info: 'bg-info',
};

export function StatsCard({
  title,
  value,
  icon: Icon,
  variant = 'default',
  className,
  trend,
  loading = false,
}: StatsCardProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden p-4 rounded-lg border border-[hsl(var(--border-subtle))] shadow-[var(--shadow-elegant-sm)] transition-shadow duration-200 hover:shadow-[var(--shadow-elegant)]',
        variants[variant],
        className
      )}
    >
      <span className={cn('absolute left-0 top-0 h-full w-[2px] opacity-70', accentBar[variant])} />
      <div className="flex flex-col gap-3">
        <div className="flex-1 min-w-0">
          <p className="data-label pr-7 min-h-8 leading-4 break-words">{title}</p>
          <p className={cn('mt-2 text-2xl font-semibold leading-none tracking-normal tabular-nums', textVariants[variant])}>
            {loading ? <Skeleton className="h-6 w-12" /> : value}
          </p>
          {trend !== undefined && (
            <p className={cn(
              'text-xs font-medium mt-2 tabular-nums',
              trend >= 0 ? 'text-success' : 'text-destructive'
            )}>
              {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
            </p>
          )}
        </div>
        {Icon && (
          <div className={cn('absolute right-3 top-3 p-1 rounded-md shrink-0', iconVariants[variant])}>
            <Icon className="w-4 h-4" strokeWidth={1.75} />
          </div>
        )}
      </div>
    </div>
  );
}
