-- 1. Tighten INSERT policy on public.audit_logs (replace WITH CHECK (true))
DROP POLICY IF EXISTS "System can insert audit logs" ON public.audit_logs;

CREATE POLICY "Authenticated users can insert audit logs"
ON public.audit_logs
FOR INSERT
TO authenticated
WITH CHECK (
  (
    usuario_id IS NULL
    OR EXISTS (
      SELECT 1
      FROM public.profiles p
      WHERE p.id = audit_logs.usuario_id
        AND p.auth_uid = auth.uid()
    )
  )
  AND (
    public.is_staff(auth.uid())
    OR (
      requisicao_id IS NOT NULL
      AND EXISTS (
        SELECT 1
        FROM public.requisicoes r
        WHERE r.id = audit_logs.requisicao_id
          AND public.can_view_requisicao(r.solicitante_email)
      )
    )
  )
);

-- 2. Tighten DELETE policy on storage.objects for requisicoes-anexos
DROP POLICY IF EXISTS "Staff can delete anexos" ON storage.objects;

CREATE POLICY "Staff can delete anexos"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'requisicoes-anexos'
  AND (
    public.is_staff(auth.uid())
    OR owner_id = (SELECT auth.uid()::text)
  )
);