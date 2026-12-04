import { useEffect, useState } from 'react';
import { MessageSquare, History, Send } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
interface Comment { id: string; conteudo: string; usuario_nome: string | null; created_at: string | null }
interface Audit { id: string; acao: string; created_at: string | null }
export function RequestActivity({ requestId }: { requestId: string }) {
  const { isStaff, profile } = useAuth();
  const { toast } = useToast();
  const [comments, setComments] = useState<Comment[]>([]);
  const [audit, setAudit] = useState<Audit[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [sending, setSending] = useState(false);
  useEffect(() => {
    let active = true; setDraft(''); setComments([]); setAudit([]); setLoading(true); setError(false);
    if (!isStaff) { setLoading(false); return; }
    Promise.all([
      supabase.from('comentarios').select('id,conteudo,usuario_nome,created_at').eq('requisicao_id',requestId).order('created_at',{ascending:true}),
      supabase.from('audit_logs').select('id,acao,created_at').eq('requisicao_id',requestId).order('created_at',{ascending:false}).limit(50),
    ]).then(([c,a]) => {
      if (!active) return;
      if (c.error || a.error) setError(true);
      else { setComments(c.data ?? []); setAudit(a.data ?? []); }
      setLoading(false);
    });
    return () => { active = false; };
  }, [requestId,isStaff]);
  const send = async () => {
    if (!isStaff || !profile?.id || !draft.trim() || sending) return;
    setSending(true);
    const { data, error } = await supabase.from('comentarios').insert({ requisicao_id: requestId, usuario_id: profile.id, usuario_nome: profile.nome, conteudo: draft.trim() }).select('id,conteudo,usuario_nome,created_at').single();
    setSending(false);
    if (error) { toast({ title: 'Não foi possível enviar o comentário', variant:'destructive' }); return; }
    if (data) setComments(prev => [...prev,data]); setDraft('');
  };
  const date = (value: string | null) => value ? new Date(value).toLocaleString('pt-BR') : 'Data indisponível';
  return <section className="space-y-4 border-t border-border pt-4">
    <h3 className="flex items-center gap-2 text-sm"><MessageSquare className="h-4 w-4 text-primary" />Comentários</h3>
    {!isStaff ? <p className="text-xs text-muted-foreground">Comentários e auditoria estão disponíveis apenas para a equipe, conforme as permissões atuais.</p> : <>
      {loading ? <p className="text-xs text-muted-foreground">Carregando histórico...</p> : error ? <p role="alert" className="text-xs text-destructive">Não foi possível carregar o histórico.</p> : <>
        {comments.length === 0 && <p className="text-xs text-muted-foreground">Nenhum comentário registrado.</p>}
        {comments.map(c => <div key={c.id} className="border-l-2 border-border pl-3"><p className="text-xs text-muted-foreground">{c.usuario_nome ?? 'Usuário'} · {date(c.created_at)}</p><p className="mt-1 text-sm whitespace-pre-wrap break-words">{c.conteudo}</p></div>)}
      </>}
      <Textarea aria-label="Novo comentário" value={draft} onChange={e => setDraft(e.target.value)} placeholder="Adicionar comentário..." rows={3} disabled={sending} />
      <Button size="sm" onClick={send} disabled={!draft.trim() || sending}><Send className="h-3.5 w-3.5" />{sending ? 'Enviando...' : 'Comentar'}</Button>
      <h3 className="flex items-center gap-2 pt-3 text-sm"><History className="h-4 w-4 text-primary" />Histórico de ações</h3>
      {!loading && !error && audit.length === 0 && <p className="text-xs text-muted-foreground">Nenhuma ação registrada.</p>}
      {audit.map(a => <div key={a.id} className="flex flex-wrap justify-between gap-2 border-b border-border py-2 text-xs"><span>{a.acao}</span><span className="text-muted-foreground">{date(a.created_at)}</span></div>)}
    </>}
  </section>;
}
