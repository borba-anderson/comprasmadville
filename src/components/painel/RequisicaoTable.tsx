import { FileText, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Requisicao, ValorHistorico } from '@/types';
import { ExpandableRow } from './ExpandableRow';
import { ViewMode } from './types';
import { SortConfig, SortField } from './hooks/useSorting';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { RequestColumnId, REQUEST_COLUMNS } from './hooks/useTableColumns';
import { cn } from '@/lib/utils';

interface RequisicaoTableProps {
  requisicoes: Requisicao[];
  isLoading: boolean;
  viewMode: ViewMode;
  selectedId: string | null;
  valorHistoryMap: Record<string, ValorHistorico[]>;
  onSelect: (requisicao: Requisicao) => void;
  onViewDetails: (requisicao: Requisicao) => void;
  onSendEmail: (requisicao: Requisicao) => void;
  formatCurrency: (value: number | null | undefined) => string;
  hasFilters: boolean;
  sortConfig: SortConfig;
  onSort: (field: SortField) => void;
  // Multi-select props
  isItemSelected?: (id: string) => boolean;
  onToggleItem?: (id: string) => void;
  onToggleAll?: () => void;
  allSelected?: boolean;
  someSelected?: boolean;
  // Read-only mode for solicitantes
  readOnly?: boolean;
  // Callback to refresh data
  onUpdate?: () => void;
  visibleColumns?: RequestColumnId[];
  columnWidth?: (id: RequestColumnId) => number;
  onResizeColumn?: (id: RequestColumnId, width: number) => void;
}

interface SortableHeaderProps {
  field: SortField;
  label: string;
  sortConfig: SortConfig;
  onSort: (field: SortField) => void;
  className?: string;
}

function SortableHeader({ field, label, sortConfig, onSort, className }: SortableHeaderProps) {
  const isActive = sortConfig.field === field;
  
  return (
    <TableHead 
      className={cn(
        'font-semibold text-foreground/80 select-none hover:bg-muted/70 transition-colors',
        className
      )}
      aria-sort={isActive ? (sortConfig.direction === 'desc' ? 'descending' : 'ascending') : 'none'}
    >
      <Button variant="ghost" onClick={() => onSort(field)} className={cn("h-8 w-full px-0 justify-start text-xs font-semibold", className?.includes("text-right") && "justify-end", className?.includes("text-center") && "justify-center")}>
        <span>{label}</span>
        {isActive ? (
          sortConfig.direction === 'desc' ? (
            <ArrowDown className="w-3 h-3 text-primary" />
          ) : (
            <ArrowUp className="w-3 h-3 text-primary" />
          )
        ) : (
          <ArrowUpDown className="w-3 h-3 text-muted-foreground/50" />
        )}
      </Button>
    </TableHead>
  );
}

export function RequisicaoTable({
  requisicoes,
  isLoading,
  viewMode,
  selectedId,
  valorHistoryMap,
  onSelect,
  onViewDetails,
  onSendEmail,
  formatCurrency,
  hasFilters,
  sortConfig,
  onSort,
  isItemSelected,
  onToggleItem,
  onToggleAll,
  allSelected = false,
  someSelected = false,
  readOnly = false,
  onUpdate,
  visibleColumns = REQUEST_COLUMNS.map(c => c.id),
  columnWidth = (id) => REQUEST_COLUMNS.find(c => c.id === id)?.width ?? 100,
  onResizeColumn,
}: RequisicaoTableProps) {
  const hasMultiSelect = isItemSelected && onToggleItem && onToggleAll;
  if (isLoading) {
    return (
      <div className="space-y-3 p-4" aria-label="Carregando requisições">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
    );
  }

  if (requisicoes.length === 0) {
    return (
      <div className="p-12 text-center">
        <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-lg font-semibold">Nenhuma requisição encontrada</p>
        <p className="text-muted-foreground text-sm">
          {hasFilters ? 'Tente ajustar os filtros' : 'As requisições aparecerão aqui'}
        </p>
      </div>
    );
  }

  const columns = REQUEST_COLUMNS.filter(c => visibleColumns.includes(c.id));
  const tableWidth = columns.reduce((sum,c) => sum + columnWidth(c.id), 40 + (hasMultiSelect ? 40 : 0));
  const isCompact = viewMode === 'compact';

  return (
    <div className="overflow-x-auto rounded-lg border border-border/60">
      <Table className="table-fixed" style={{ width: tableWidth, minWidth: '100%' }} wrapperClassName="max-h-[calc(100dvh-340px)] min-h-40 custom-scrollbar">
        <colgroup>
          {hasMultiSelect && <col style={{ width: 40 }} />}
          <col style={{ width: 40 }} />
          {columns.map(c => <col key={c.id} style={{ width: columnWidth(c.id) }} />)}
        </colgroup>
        <TableHeader className="sticky top-0 z-10 bg-card shadow-elegant-sm">
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            {hasMultiSelect && <TableHead className="px-2"><Checkbox checked={someSelected ? 'indeterminate' : allSelected} onCheckedChange={onToggleAll} aria-label="Selecionar todos os resultados" /></TableHead>}
            <TableHead className="px-2" />
            {columns.map(c => <TableHead key={c.id} className="relative px-3" aria-sort={'field' in c && sortConfig.field === c.field ? (sortConfig.direction === 'asc' ? 'ascending' : 'descending') : undefined}>
              {'field' in c ? <Button variant="ghost" className={cn("h-8 w-full px-0 text-xs justify-start", 'align' in c && c.align === 'right' && 'justify-end', 'align' in c && c.align === 'center' && 'justify-center')} onClick={() => onSort(c.field as SortField)}>
                {c.label}{sortConfig.field === c.field ? sortConfig.direction === 'asc' ? <ArrowUp className="h-3 w-3 text-primary" /> : <ArrowDown className="h-3 w-3 text-primary" /> : <ArrowUpDown className="h-3 w-3 text-muted-foreground/50" />}
              </Button> : <span className="text-xs">{c.label}</span>}
              {onResizeColumn && <span role="separator" aria-label={`Redimensionar ${c.label}`} aria-orientation="vertical" aria-valuenow={Math.round(columnWidth(c.id))} aria-valuemin={52} aria-valuemax={600} tabIndex={0}
                className="absolute inset-y-0 right-0 w-2 cursor-col-resize border-r border-border hover:bg-primary/15 focus-visible:bg-primary/15 focus-visible:outline-none touch-none"
                onClick={e => e.stopPropagation()}
                onKeyDown={e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); onResizeColumn(c.id, columnWidth(c.id) + (e.key === 'ArrowRight' ? 16 : -16)); } }}
                onPointerDown={e => {
                  e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId);
                  e.currentTarget.dataset.startX = String(e.clientX); e.currentTarget.dataset.startWidth = String(columnWidth(c.id));
                }}
                onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) onResizeColumn(c.id, Number(e.currentTarget.dataset.startWidth) + e.clientX - Number(e.currentTarget.dataset.startX)); }}
                onPointerUp={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId); }}
              />}
            </TableHead>)}
          </TableRow>
        </TableHeader>
        <TableBody className="text-sm">
          {requisicoes.map((req) => (
            <ExpandableRow
              key={req.id}
              requisicao={req}
              visibleColumns={visibleColumns}
              viewMode={viewMode}
              isSelected={selectedId === req.id}
              valorHistory={valorHistoryMap[req.id]}
              onSelect={() => onSelect(req)}
              onViewDetails={() => onViewDetails(req)}
              onStatusUpdate={() => onViewDetails(req)}
              onSendEmail={() => onSendEmail(req)}
              formatCurrency={formatCurrency}
              isChecked={isItemSelected?.(req.id) ?? false}
              onToggleCheck={onToggleItem ? () => onToggleItem(req.id) : undefined}
              readOnly={readOnly}
              onUpdate={onUpdate}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
