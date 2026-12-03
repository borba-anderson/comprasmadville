import { Sparkles, AlertTriangle, TrendingUp, Activity, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type InsightVariant = "risk" | "opportunity" | "trend" | "anomaly" | "neutral";

interface AIInsightInlineProps {
  text: string;
  variant?: InsightVariant;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
}

const VARIANT_CFG: Record<InsightVariant, { icon: any; ring: string; iconBg: string; dot: string }> = {
  risk: {
    icon: AlertTriangle,
    ring: "border-destructive/20 bg-destructive/5",
    iconBg: "bg-destructive/10 text-destructive",
    dot: "bg-destructive",
  },
  opportunity: {
    icon: TrendingUp,
    ring: "border-success/20 bg-success/5",
    iconBg: "bg-success/10 text-success",
    dot: "bg-success",
  },
  trend: {
    icon: Activity,
    ring: "border-info/20 bg-info/5",
    iconBg: "bg-info/10 text-info",
    dot: "bg-info",
  },
  anomaly: {
    icon: Sparkles,
    ring: "border-border bg-muted/30",
    iconBg: "bg-foreground text-background",
    dot: "bg-foreground/80",
  },
  neutral: {
    icon: Sparkles,
    ring: "border-border bg-muted/30",
    iconBg: "bg-muted text-muted-foreground",
    dot: "bg-muted-foreground",
  },
};

export function AIInsightInline({
  text,
  variant = "neutral",
  actionLabel,
  onAction,
  compact,
}: AIInsightInlineProps) {
  const cfg = VARIANT_CFG[variant];
  const Icon = cfg.icon;

  return (
    <div
      className={cn(
        "group flex items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors",
        cfg.ring,
        compact && "py-2",
      )}
    >
      <div className="relative flex-shrink-0">
        <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center", cfg.iconBg)}>
          <Icon className="w-3.5 h-3.5" />
        </div>
        <span className={cn("absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full ring-2 ring-card", cfg.dot)} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="eyebrow text-[9px] tracking-[0.1em]">Análise · Insight</span>
        </div>
        <p className="text-[12.5px] text-foreground leading-snug">{text}</p>
      </div>

      {actionLabel && onAction && (
        <Button variant="ghost"
          onClick={onAction}
          className="flex-shrink-0 inline-flex items-center gap-1 text-[11.5px] font-semibold text-foreground hover:text-foreground px-2 py-1 rounded-md hover:bg-card/80 transition-colors"
        >
          {actionLabel}
          <ArrowRight className="w-3 h-3" />
        </Button>
      )}
    </div>
  );
}
