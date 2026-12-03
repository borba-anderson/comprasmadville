import { lazy, Suspense } from "react";
import { useLocation, Routes, Route } from 'react-router-dom';
import Index from '@/pages/Index';
import Auth from '@/pages/Auth';
const Requisicao = lazy(() => import('@/pages/Requisicao'));
const Painel = lazy(() => import('@/pages/Painel'));
const RequisicaoDetalhe = lazy(() => import('@/pages/RequisicaoDetalhe'));
const Usuarios = lazy(() => import('@/pages/Usuarios'));
const AlterarSenha = lazy(() => import('@/pages/AlterarSenha'));
const Operacoes = lazy(() => import('@/pages/Operacoes'));
const Workspace = lazy(() => import('@/pages/Workspace'));
const Auditoria = lazy(() => import('@/pages/Auditoria'));
const CotacaoInteligente = lazy(() => import('@/pages/CotacaoInteligente'));
const Tasks = lazy(() => import('@/pages/Tasks'));
const OAuthConsent = lazy(() => import('@/pages/OAuthConsent'));
import NotFound from '@/pages/NotFound';
import { AppShell } from '@/components/layout/AppShell';

export function AnimatedRoutes() {
  const location = useLocation();

  return (
    <div className="animate-fade-in">
      <Suspense fallback={<div role="status" aria-label="Carregando página" className="flex min-h-60 items-center justify-center"><span className="spinner text-primary" /></div>}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Index />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/.lovable/oauth/consent" element={<OAuthConsent />} />

        <Route path="/requisicao" element={<AppShell><Suspense fallback={<div role="status" aria-label="Carregando página" className="flex min-h-60 items-center justify-center"><span className="spinner text-primary" /></div>}><Requisicao /></Suspense></AppShell>} />
        <Route path="/operacoes" element={<AppShell><Suspense fallback={<div role="status" aria-label="Carregando página" className="flex min-h-60 items-center justify-center"><span className="spinner text-primary" /></div>}><Operacoes /></Suspense></AppShell>} />
        <Route path="/workspace" element={<AppShell><Suspense fallback={<div role="status" aria-label="Carregando página" className="flex min-h-60 items-center justify-center"><span className="spinner text-primary" /></div>}><Workspace /></Suspense></AppShell>} />
        <Route path="/auditoria" element={<AppShell><Suspense fallback={<div role="status" aria-label="Carregando página" className="flex min-h-60 items-center justify-center"><span className="spinner text-primary" /></div>}><Auditoria /></Suspense></AppShell>} />
        <Route path="/orcamento-inteligente" element={<AppShell><Suspense fallback={<div role="status" aria-label="Carregando página" className="flex min-h-60 items-center justify-center"><span className="spinner text-primary" /></div>}><Auditoria /></Suspense></AppShell>} />
        <Route path="/cotacao-inteligente" element={<AppShell><Suspense fallback={<div role="status" aria-label="Carregando página" className="flex min-h-60 items-center justify-center"><span className="spinner text-primary" /></div>}><CotacaoInteligente /></Suspense></AppShell>} />
        <Route path="/tasks" element={<AppShell><Suspense fallback={<div role="status" aria-label="Carregando página" className="flex min-h-60 items-center justify-center"><span className="spinner text-primary" /></div>}><Tasks /></Suspense></AppShell>} />
        <Route path="/painel" element={<AppShell><Suspense fallback={<div role="status" aria-label="Carregando página" className="flex min-h-60 items-center justify-center"><span className="spinner text-primary" /></div>}><Painel /></Suspense></AppShell>} />
        <Route path="/painel/:id" element={<AppShell><Suspense fallback={<div role="status" aria-label="Carregando página" className="flex min-h-60 items-center justify-center"><span className="spinner text-primary" /></div>}><RequisicaoDetalhe /></Suspense></AppShell>} />
        <Route path="/usuarios" element={<AppShell><Suspense fallback={<div role="status" aria-label="Carregando página" className="flex min-h-60 items-center justify-center"><span className="spinner text-primary" /></div>}><Usuarios /></Suspense></AppShell>} />
        <Route path="/alterar-senha" element={<AppShell><Suspense fallback={<div role="status" aria-label="Carregando página" className="flex min-h-60 items-center justify-center"><span className="spinner text-primary" /></div>}><AlterarSenha /></Suspense></AppShell>} />

        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
    </div>
  );
}

