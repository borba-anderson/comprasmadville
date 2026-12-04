import { useState, useEffect, useCallback } from 'react';
export const REQUEST_COLUMNS = [
  { id: 'item', label: 'Item', width: 240, required: true, field: 'item_nome' },
  { id: 'solicitante', label: 'Solicitante', width: 150, field: 'solicitante_nome' },
  { id: 'quantidade', label: 'Qtd', width: 76, field: 'quantidade', align: 'center' },
  { id: 'prioridade', label: 'Prioridade', width: 100, field: 'prioridade', align: 'center' },
  { id: 'status', label: 'Status', width: 125, field: 'status', align: 'center' },
  { id: 'comprador', label: 'Comprador', width: 120, field: 'comprador_nome' },
  { id: 'fornecedor', label: 'Fornecedor', width: 150, field: 'fornecedor_nome', hidden: true },
  { id: 'previsao', label: 'Previsão', width: 105, field: 'previsao_entrega', align: 'center' },
  { id: 'sla', label: 'SLA', width: 95, align: 'center' },
  { id: 'valor', label: 'Valor', width: 120, field: 'valor', align: 'right' },
  { id: 'data', label: 'Data', width: 100, field: 'created_at', hidden: true, align: 'center' },
  { id: 'acoes', label: 'Ações', width: 52, required: true, align: 'right' },
] as const;
export type RequestColumnId = typeof REQUEST_COLUMNS[number]['id'];
interface ColumnPreferences { hidden: string[]; widths: Record<string, number> }
const defaults = (): ColumnPreferences => ({ hidden: REQUEST_COLUMNS.filter(c => 'hidden' in c && c.hidden).map(c => c.id), widths: {} });
const KEY = 'gmad-request-table-columns-v1';
export function useTableColumns() {
  const [preferences, setPreferences] = useState<ColumnPreferences>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
      if (saved && Array.isArray(saved.hidden) && saved.widths && typeof saved.widths === 'object') return saved;
    } catch { /* Use defaults when preferences are corrupt. */ }
    return defaults();
  });
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(preferences)), [preferences]);
  const visible = REQUEST_COLUMNS.filter(c => ('required' in c && c.required) || !preferences.hidden.includes(c.id));
  const width = useCallback((id: RequestColumnId) => {
    const saved = preferences.widths[id];
    return Number.isFinite(saved) ? Math.min(600, Math.max(52, saved)) : REQUEST_COLUMNS.find(c => c.id === id)?.width ?? 100;
  }, [preferences.widths]);
  const resize = useCallback((id: RequestColumnId, size: number) => setPreferences(prev => ({ ...prev, widths: { ...prev.widths, [id]: Math.min(600, Math.max(52, size)) } })), []);
  const toggle = (id: RequestColumnId) => setPreferences(prev => ({ ...prev, hidden: prev.hidden.includes(id) ? prev.hidden.filter(v => v !== id) : [...prev.hidden, id] }));
  return { visible, width, resize, toggle, reset: () => setPreferences(defaults()) };
}
