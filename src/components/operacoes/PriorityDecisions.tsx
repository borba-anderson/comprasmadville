import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Requisicao } from "@/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, CheckCircle2, Clock, Flame, ArrowRight, Truck } from "lucide-react";

const TERMINAL: Requisicao["status"][] = ["recebido", "rejeitado", "cancelado"];

const fmtBRL = (v: number) =>
  v >= 1000
    ? `R$ ${(v / 1000).toFixed(1).replace(".", ",")}k`
    : v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

type Decision = {
  id: string;
  reqId: string;
  priority: 1 | 2 | 3;
  icon: any;
  iconBg: string;
  title: string;
  detail: string;
  actionLabel: string;
  badge?: string;
  meta?: string;
};

interface Props {
  reqs: Requisicao[];
  limit?: number;
  loading?: boolean;
}

export function PriorityDecisions({ reqs, limit = 5, loading = false }: Props) {
  const navigate = useNavigate();

  const decisions = useMemo<Decision[]>(() => {
    const now = new Date();
    const out: Decision[] = [];

    // 1) Pendentes de alta prioridade
    reqs
      .filter((r) => r.status === "pendente" && r.prioridade === "ALTA")
      .slice(0, 3)
      .forEach((r) =>
        out.push({
          id: `${r.id}-pa`,
          reqId: r.id,
          priority: 1,
          icon: Flame,
          iconBg: "bg-destructive/10 text-destructive",
          title: `Aprovar urgente · ${r.item_nome}`,
          detail: `${r.solicitante_nome} — ${r.solicitante_setor}`,
          actionLabel: "Revisar",
          badge: r.protocolo,
          meta: r.valor_orcado ? `Orçado ${fmtBRL(r.valor_orcado)}` : undefined,
        }),
      );

    // 2) Atrasos com fornecedor
    reqs
      .filter(
        (r) =>
          r.previsao_entrega && new Date(r.previsao_entrega) < now && !TERMINAL.includes(r.status),
      )
      .slice(0, 3)
      .forEach((r) => {
        const days = Math.floor(
          (now.getTime() - new Date(r.previsao_entrega!).getTime()) / 86400000,
        );
        out.push({
          id: `${r.id}-dl`,
          reqId: r.id,
          priority: 2,
          icon: AlertTriangle,
          iconBg: "bg-warning/10 text-warning",
          title: `Resolver atraso · ${r.fornecedor_nome || "Fornecedor"}`,
          detail: `${r.item_nome} • ${days}d em atraso`,
          actionLabel: "Acionar",
          badge: r.protocolo,
          meta: r.valor ? `Valor ${fmtBRL(r.valor)}` : undefined,
        });
      });

    // 3) Comprados aguardando recebimento (entrega próxima)
    reqs
      .filter((r) => {
        if (r.status !== "comprado" && r.status !== "em_entrega") return false;
        if (!r.previsao_entrega) return false;
        const d = (new Date(r.previsao_entrega).getTime() - now.getTime()) / 86400000;
        return d >= 0 && d <= 2;
      })
      .slice(0, 2)
      .forEach((r) =>
        out.push({
          id: `${r.id}-rc`,
          reqId: r.id,
          priority: 3,
          icon: Truck,
          iconBg: "bg-info/10 text-info",
          title: `Confirmar recebimento iminente · ${r.item_nome}`,
          detail: `${r.fornecedor_nome || "—"}`,
          actionLabel: "Acompanhar",
          badge: r.protocolo,
        }),
      );

    return out.sort((a, b) => a.priority - b.priority).slice(0, limit);
  }, [reqs, limit]);

  if (loading) {
    return (
      <div className="card-elevated-static p-5" aria-label="Carregando decisões prioritárias">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-9 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-40" />
            <Skeleton className="h-3 w-56 max-w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (decisions.length === 0) {
    return (
      <div className="card-elevated-static p-5 flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-success/10 flex items-center justify-center">
          <CheckCircle2 className="w-4 h-4 text-success" />
        </div>
        <div>
          <div className="text-[13px] font-semibold text-foreground">Sem decisões pendentes</div>
          <div className="text-[12px] text-muted-foreground">Cadeia em equilíbrio operacional.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="card-elevated-static overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-foreground flex items-center justify-center">
            <Clock className="w-3.5 h-3.5 text-background" />
          </div>
          <div>
            <div className="text-[13px] font-semibold text-foreground">Decisões prioritárias</div>
            <div className="text-[11px] text-muted-foreground">
              {decisions.length} ação(ões) que destravam a operação agora
            </div>
          </div>
        </div>
      </div>

      <ul className="divide-y divide-border">
        {decisions.map((d, idx) => {
          const Icon = d.icon;
          return (
            <li
              key={d.id}
              className="group relative flex flex-wrap sm:flex-nowrap items-center gap-3 px-5 py-3.5 hover:bg-[hsl(var(--surface-2))]/60 transition-colors"
              style={{ animation: `fadeIn .35s ease-out ${idx * 40}ms backwards` }}
            >
              <div
                className={cn(
                  "absolute left-0 top-3 bottom-3 w-[3px] rounded-r-full",
                  d.priority === 1 && "bg-destructive",
                  d.priority === 2 && "bg-warning",
                  d.priority === 3 && "bg-info",
                )}
              />
              <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0", d.iconBg)}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="text-[13px] font-semibold text-foreground break-words">{d.title}</span>
                  {d.badge && (
                    <span className="text-[10px] font-mono text-muted-foreground flex-shrink-0">
                      {d.badge}
                    </span>
                  )}
                </div>
                <div className="text-[11.5px] text-muted-foreground break-words">
                  {d.detail}
                  {d.meta && <span className="text-muted-foreground"> · {d.meta}</span>}
                </div>
              </div>
              <div className="flex-shrink-0 flex items-center gap-1">
                <Button variant="ghost"
                  onClick={() => navigate(`/painel/${d.reqId}`)}
                  className="hidden sm:inline-flex h-8 items-center text-[11.5px] font-medium text-muted-foreground hover:text-foreground px-2 py-1.5 rounded-md hover:bg-muted transition-colors"
                >
                  Ver
                </Button>
                <Button variant="ghost"
                  onClick={() => navigate(`/painel/${d.reqId}`)}
                  className="inline-flex h-8 items-center gap-1 text-[11.5px] font-semibold text-background bg-foreground hover:bg-foreground/90 px-3 py-1.5 rounded-md transition-colors"
                >
                  {d.actionLabel}
                  <ArrowRight className="w-3 h-3" />
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
