import { useState, useMemo } from 'react';
import { ChevronDown, Paperclip, Download, History, FileText, User, Package, AlertTriangle, Building } from 'lucide-react';
import { Requisicao, STATUS_CONFIG, ValorHistorico, getUnidadeSigla } from '@/types';
import { StatusBadge } from '@/components/StatusBadge';
import { PriorityBadge } from '@/components/PriorityBadge';
import { DeliveryBadge } from './DeliveryBadge';
import { SLAIndicator } from './SLAIndicator';
import { QuickActionsMenu } from './QuickActionsMenu';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ViewMode } from './types';
import type { RequestColumnId } from './hooks/useTableColumns';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface ExpandableRowProps {
  requisicao: Requisicao;
  viewMode: ViewMode;
  isSelected: boolean;
  valorHistory?: ValorHistorico[];
  onSelect: () => void;
  onViewDetails: () => void;
  onStatusUpdate: () => void;
  onSendEmail: () => void;
  formatCurrency: (value: number | null | undefined) => string;
  // Multi-select props
  isChecked?: boolean;
  onToggleCheck?: () => void;
  // Read-only mode for solicitantes
  readOnly?: boolean;
  // Callback to refresh data
  onUpdate?: () => void;
  visibleColumns?: RequestColumnId[];
}

export function ExpandableRow({
  requisicao,
  viewMode,
  isSelected,
  valorHistory = [],
  onSelect,
  onViewDetails,
  onStatusUpdate,
  onSendEmail,
  formatCurrency,
  isChecked = false,
  onToggleCheck,
  readOnly = false,
  onUpdate,
  visibleColumns,
}: ExpandableRowProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const visible = (id: RequestColumnId) => !visibleColumns || visibleColumns.includes(id);
  const hasMultiSelect = onToggleCheck !== undefined;

  // Parse date string correctly to avoid timezone issues
  const parseDateString = (dateString: string): Date => {
    // If it's a date-only string like "2025-01-20", parse without timezone
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      const [year, month, day] = dateString.split('-').map(Number);
      return new Date(year, month - 1, day);
    }
    // Otherwise parse as is (for timestamps)
    return new Date(dateString);
  };

  const formatDate = (dateString: string) => {
    return parseDateString(dateString).toLocaleDateString('pt-BR');
  };

  const isCompact = viewMode === 'compact';

  // Check if overdue (previsao_entrega < today and not recebido/cancelado/rejeitado)
  const isOverdue = useMemo(() => {
    if (!requisicao.previsao_entrega) return false;
    if (['recebido', 'cancelado', 'rejeitado'].includes(requisicao.status)) return false;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const delivery = parseDateString(requisicao.previsao_entrega);
    delivery.setHours(0, 0, 0, 0);
    
    return delivery < today;
  }, [requisicao.previsao_entrega, requisicao.status]);

  // Get empresa short name for display
  const empresaShort = useMemo(() => {
    if (!requisicao.solicitante_empresa) return null;
    return requisicao.solicitante_empresa.replace('GMAD ', '');
  }, [requisicao.solicitante_empresa]);

  return (
    <TooltipProvider>
      <>
        {/* Main Row */}
        <tr
          className={cn(
            'border-b border-border/30 transition-all cursor-pointer group',
            isSelected && 'bg-primary/5',
            !isSelected && 'hover:bg-muted/40',
            isOverdue && 'bg-destructive/5 border-l-2 border-l-destructive',
            isCompact ? 'h-12' : 'h-20'
          )}
          onClick={onViewDetails}
          tabIndex={0}
          onKeyDown={e => { if (e.target === e.currentTarget && e.key === "Enter") onViewDetails(); }}
        >
          {/* Multi-select Checkbox */}
          {hasMultiSelect && (
            <td className="w-10 px-2">
              <Checkbox
                checked={isChecked}
                onCheckedChange={(e) => {
                  onToggleCheck();
                }}
                onClick={(e) => e.stopPropagation()}
                aria-label={`Selecionar ${requisicao.item_nome}`}
              />
            </td>
          )}

          {/* Expand Toggle + Overdue Icon */}
          <td className="w-10 px-2">
            <div className="flex items-center gap-1">
              <Button variant="ghost"
                aria-label={isExpanded ? "Recolher detalhes" : "Expandir detalhes"}
                className="h-7 w-7 p-0 rounded hover:bg-muted transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsExpanded(!isExpanded);
                }}
              >
                <ChevronDown 
                  className={cn(
                    'w-4 h-4 text-muted-foreground transition-transform',
                    isExpanded && 'rotate-180'
                  )} 
                />
              </Button>
              {isOverdue && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <AlertTriangle className="w-4 h-4 text-destructive animate-pulse" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Entrega atrasada!</p>
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
          </td>

          {/* Item */}
          {visible('item') && (<td className={cn('px-3', isCompact ? 'py-2' : 'py-3')}>
            <div className="min-w-0">
              <p className={cn(
                'font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug',
                isCompact ? 'text-sm' : 'text-[15px]'
              )} title={requisicao.item_nome}>
                {requisicao.item_nome}
              </p>
              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                <p className={cn('text-muted-foreground font-mono truncate', isCompact ? 'text-xs' : 'text-xs')}>
                  {requisicao.protocolo}
                </p>
                {empresaShort && (
                  <span className={cn('px-1.5 py-0.5 rounded bg-muted/80 text-muted-foreground whitespace-nowrap', isCompact ? 'text-xs' : 'text-xs')}>
                    {empresaShort}
                  </span>
                )}
              </div>
            </div>
          </td>)}

          {/* Solicitante */}
          {visible('solicitante') && (<td className={cn('px-3', isCompact ? 'py-2' : 'py-3')}>
            <div className="min-w-0">
              <p className={cn('font-medium line-clamp-2 leading-snug', isCompact ? 'text-sm' : 'text-[15px]')} title={requisicao.solicitante_nome}>
                {requisicao.solicitante_nome}
              </p>
              <p className={cn('text-muted-foreground truncate', isCompact ? 'text-xs' : 'text-xs')}>{requisicao.solicitante_setor}</p>
            </div>
          </td>)}

          {/* Quantidade */}
          {visible('quantidade') && (<td className={cn('px-3 text-center', isCompact ? 'py-2' : 'py-3')}>
            <span className={cn('font-semibold', isCompact ? 'text-sm' : 'text-[15px]')}>
              {requisicao.quantidade}
            </span>
            <span className={cn('text-muted-foreground ml-1', isCompact ? 'text-xs' : 'text-xs')} title={requisicao.unidade}>
              {getUnidadeSigla(requisicao.unidade)}
            </span>
          </td>)}

          {/* Prioridade */}
          {visible('prioridade') && (<td className={cn('px-2 text-center', isCompact ? 'py-2' : 'py-3')}>
            <PriorityBadge priority={requisicao.prioridade} />
          </td>)}

          {/* Status */}
          {visible('status') && (<td className={cn('px-2 text-center', isCompact ? 'py-2' : 'py-3')}>
            <StatusBadge status={requisicao.status} showIcon={false} />
          </td>)}

          {/* Comprador */}
          {visible('comprador') && (<td className={cn('px-3 text-center', isCompact ? 'py-2' : 'py-3')}>
            {requisicao.comprador_nome ? (
              <span className={cn('font-medium line-clamp-2 leading-snug', isCompact ? 'text-sm' : 'text-[15px]')} title={requisicao.comprador_nome}>{requisicao.comprador_nome}</span>
            ) : (
              <span className={cn('text-muted-foreground', isCompact ? 'text-xs' : 'text-sm')}>—</span>
            )}
          </td>)}

          {/* Fornecedor */}
          {visible('fornecedor') && (<td className={cn('px-3 text-center', isCompact ? 'py-2' : 'py-3')}>
            {requisicao.fornecedor_nome ? (
              <span className={cn('font-medium line-clamp-2 leading-snug', isCompact ? 'text-sm' : 'text-[15px]')} title={requisicao.fornecedor_nome}>{requisicao.fornecedor_nome}</span>
            ) : (
              <span className={cn('text-muted-foreground', isCompact ? 'text-xs' : 'text-sm')}>—</span>
            )}
          </td>)}

          {/* Previsão */}
          {visible('previsao') && (<td className={cn('px-2 text-center', isCompact ? 'py-2' : 'py-3')}>
            <DeliveryBadge previsao={requisicao.previsao_entrega} />
          </td>)}

          {/* SLA */}
          {visible('sla') && (<td className={cn('px-2 text-center', isCompact ? 'py-2' : 'py-3')}>
            <SLAIndicator requisicao={requisicao} compact={false} />
          </td>)}

          {/* Valor */}
          {visible('valor') && (<td className={cn('px-3 text-right', isCompact ? 'py-2' : 'py-3')}>
            <span className={cn('font-semibold tabular-nums whitespace-nowrap', isCompact ? 'text-sm' : 'text-[15px]')}>{formatCurrency(requisicao.valor)}</span>
          </td>)}

          {/* Data */}
          {visible('data') && (<td className={cn('px-3 text-center text-muted-foreground tabular-nums', isCompact ? 'py-2 text-xs' : 'py-3 text-sm')}>
            {formatDate(requisicao.created_at)}
          </td>)}

          {/* Ações */}
          {visible('acoes') && (<td className={cn('px-2 text-right', isCompact ? 'py-2' : 'py-3')}>
            <QuickActionsMenu
              requisicao={requisicao}
              onView={onViewDetails}
              onStatusUpdate={onStatusUpdate}
              onSendEmail={onSendEmail}
              onUpdate={onUpdate}
              readOnly={readOnly}
            />
          </td>)}
        </tr>

        {isExpanded && (
          <tr className="bg-muted/30">
            <td colSpan={(visibleColumns?.length ?? 12) + 1 + (hasMultiSelect ? 1 : 0)} className="p-0">
              <div className="p-4 space-y-4 animate-fade-in border-b border-border/50">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Descrição / Justificativa */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" />
                      Descrição
                    </h4>
                    <p className="text-sm bg-background rounded-lg p-3 border">
                      {requisicao.justificativa}
                    </p>
                    {requisicao.especificacoes && (
                      <p className="text-sm bg-background rounded-lg p-3 border whitespace-pre-wrap">
                        <span className="font-medium">Especificações: </span>
                        {requisicao.especificacoes}
                      </p>
                    )}
                  </div>

                  {/* Solicitante Details */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" />
                      Solicitante
                    </h4>
                    <div className="bg-background rounded-lg p-3 border space-y-1">
                      <p className="text-sm font-medium">{requisicao.solicitante_nome}</p>
                      <p className="text-xs text-muted-foreground">{requisicao.solicitante_email}</p>
                      {requisicao.solicitante_telefone && (
                        <p className="text-xs text-muted-foreground">{requisicao.solicitante_telefone}</p>
                      )}
                      {requisicao.solicitante_empresa && (
                        <p className="text-xs">
                          <span className="text-muted-foreground">Empresa: </span>
                          <span className="font-medium">{requisicao.solicitante_empresa}</span>
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">Setor: {requisicao.solicitante_setor}</p>
                    </div>
                  </div>

                  {/* Anexos & Histórico */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5" />
                      Informações Adicionais
                    </h4>
                    <div className="bg-background rounded-lg p-3 border space-y-2">
                      {/* Anexo */}
                      {requisicao.arquivo_url ? (
                        <Button variant="ghost"
                          className="flex items-center gap-2 text-sm text-primary hover:underline"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (requisicao.arquivo_url) window.open(requisicao.arquivo_url, '_blank');
                          }}
                        >
                          <Paperclip className="w-3.5 h-3.5" />
                          {requisicao.arquivo_nome || 'Ver anexo'}
                          <Download className="w-3 h-3" />
                        </Button>
                      ) : (
                        <p className="text-xs text-muted-foreground">Sem anexos</p>
                      )}

                      {/* Motivo compra */}
                      {requisicao.motivo_compra && (
                        <p className="text-xs">
                          <span className="text-muted-foreground">Motivo: </span>
                          {requisicao.motivo_compra}
                        </p>
                      )}

                      {/* Motivo rejeição */}
                      {requisicao.motivo_rejeicao && (
                        <p className="text-xs text-destructive">
                          <span className="font-medium">Rejeição: </span>
                          {requisicao.motivo_rejeicao}
                        </p>
                      )}
                    </div>

                    {/* Value History */}
                    {valorHistory.length > 0 && (
                      <div className="bg-background rounded-lg p-3 border">
                        <h5 className="text-xs font-medium flex items-center gap-1.5 mb-2">
                          <History className="w-3 h-3" />
                          Histórico de Valores
                        </h5>
                        <div className="space-y-1 max-h-24 overflow-y-auto">
                          {valorHistory.slice(0, 3).map((h) => (
                            <div key={h.id} className="text-xs flex justify-between">
                              <span className="text-muted-foreground">
                                {new Date(h.created_at).toLocaleDateString('pt-BR')}
                              </span>
                              <span>
                                {h.valor_anterior ? formatCurrency(h.valor_anterior) : 'N/A'} → {formatCurrency(h.valor_novo)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </td>
          </tr>
        )}
      </>
    </TooltipProvider>
  );
}
