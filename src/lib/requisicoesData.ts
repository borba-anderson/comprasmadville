import { supabase } from '@/integrations/supabase/client';
import type { Requisicao } from '@/types';
import { collectPages } from './paginatedData';

/** RLS remains authoritative; pagination never expands the user's visibility. */
export async function fetchRequisicoes(): Promise<Requisicao[]> {
  return collectPages<Requisicao>((from, to) =>
    supabase.from('requisicoes').select('*')
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(from, to),
  );
}
