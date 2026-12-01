import { cn } from '@/lib/utils';
import { KanbanStage, KanbanRequisicao, formatBRL } from './types';
import { KanbanCard } from './KanbanCard';
import { Skeleton } from '@/components/ui/skeleton';

interface KanbanColumnProps {
  stage: KanbanStage;
  cards: KanbanRequisicao[];
  loading?: boolean;
  isOver: boolean;
  draggingId: string | null;
  onCardClick: (req: KanbanRequisicao) => void;
  onCardDragStart: (id: string) => void;
  onCardDragEnd: () => void;
  onDragOver: () => void;
  onDragLeave: () => void;
  onDrop: () => void;
}

export function KanbanColumn({
  stage,
  cards,
  loading = false,
  isOver,
  draggingId,
  onCardClick,
  onCardDragStart,
  onCardDragEnd,
  onDragOver,
  onDragLeave,
  onDrop,
}: KanbanColumnProps) {
  const total = cards.reduce((s, c) => s + (c.valor ?? c.valor_orcado ?? 0), 0);

  return (
    <section
      onDragOver={(e) => {
        e.preventDefault();
        onDragOver();
      }}
      onDragLeave={onDragLeave}
      onDrop={(e) => {
        e.preventDefault();
        onDrop();
      }}
      className={cn(
        'flex w-[272px] shrink-0 flex-col rounded-xl border bg-[hsl(var(--surface-1))] transition-colors',
        isOver ? 'border-primary/60 bg-primary/5' : 'border-[hsl(var(--border-subtle))]'
      )}
    >
      <header className="px-3 pt-3 pb-2">
        <div className="flex items-center justify-between">
          <h2 className="text-[12px] font-semibold tracking-[-0.01em] text-[hsl(var(--text-primary))]">
            {stage.label}
          </h2>
          <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-[hsl(var(--text-tertiary))]">
            {loading && cards.length === 0 ? '…' : cards.length}
          </span>
        </div>
        <p className="mt-0.5 text-[11px] text-[hsl(var(--text-quaternary))]">
          {total > 0 ? formatBRL(total) : stage.hint}
        </p>
      </header>

      <div className="flex flex-1 flex-col gap-2 overflow-y-auto px-2 pb-3 custom-scrollbar min-h-[120px] max-h-[calc(100vh-300px)]">
        {cards.map((req) => (
          <KanbanCard
            key={req.id}
            req={req}
            dragging={draggingId === req.id}
            onClick={() => onCardClick(req)}
            onDragStart={() => onCardDragStart(req.id)}
            onDragEnd={onCardDragEnd}
          />
        ))}
        {loading && cards.length === 0 && (
          <div className="space-y-2" aria-label={`Carregando ${stage.label}`}>
            {[0, 1].map((item) => (
              <div key={item} className="surface-card space-y-3 p-3">
                <div className="flex items-start justify-between gap-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-12" />
                </div>
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            ))}
          </div>
        )}
        {!loading && cards.length === 0 && (
          <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-[hsl(var(--border-subtle))] p-4 text-[11px] text-[hsl(var(--text-quaternary))]">
            Arraste cartões para cá
          </div>
        )}
      </div>
    </section>
  );
}
