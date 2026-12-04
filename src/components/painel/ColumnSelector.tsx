import { Columns3, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { REQUEST_COLUMNS, RequestColumnId } from './hooks/useTableColumns';
export function ColumnSelector({ visible, onToggle, onReset }: { visible: string[]; onToggle: (id: RequestColumnId) => void; onReset: () => void }) {
  return <Popover><PopoverTrigger asChild><Button variant="outline" size="sm" className="h-8 gap-2"><Columns3 className="h-4 w-4" />Colunas</Button></PopoverTrigger>
    <PopoverContent align="end" className="w-56 p-3">
      <div className="space-y-2">{REQUEST_COLUMNS.map(c => <label key={c.id} className="flex items-center gap-2 text-sm">
        <Checkbox checked={visible.includes(c.id)} disabled={'required' in c && c.required} onCheckedChange={() => onToggle(c.id)} />{c.label}
      </label>)}</div><Button variant="ghost" size="sm" className="mt-3 w-full justify-start" onClick={onReset}><RotateCcw className="h-3.5 w-3.5" />Restaurar colunas</Button>
    </PopoverContent></Popover>;
}
