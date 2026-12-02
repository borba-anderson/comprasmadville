import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, DollarSign } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatsCard } from "@/components/StatsCard";
import { GastosDashboard } from "@/components/dashboard";
import {
  FiltersBar,
  RequisicaoTable,
  PaginationControls,
  usePainelFilters,
  useSorting,
  usePagination,
} from "@/components/painel";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useRealtimeNotifications } from "@/hooks/useRealtimeNotifications";
import { Requisicao, RequisicaoStats, ValorHistorico } from "@/types";
import { Clock, CheckCircle, XCircle, TrendingUp, Package, ShoppingCart } from "lucide-react";

const AUTO_REFRESH_INTERVAL = 15000;

export default function Painel() {
  const [requisicoes, setRequisicoes] = useState<Requisicao[]>([]);
  const [stats, setStats] = useState<RequisicaoStats>({
    total: 0,
    pendente: 0,
    em_analise: 0,
    aprovado: 0,
    cotando: 0,
    comprado: 0,
    rejeitado: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedRequisicao, setSelectedRequisicao] = useState<Requisicao | null>(null);
  const [valorHistoryMap, _setValorHistoryMap] = useState<Record<string, ValorHistorico[]>>({});

  const { user, profile, isStaff, isLoading: authLoading, rolesLoaded } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const isReadOnly = !isStaff;
  const {
    filters,
    updateFilter,
    filteredRequisicoes,
    savedFilters,
    saveFilter,
    loadFilter,
    deleteFilter,
    resetFilters,
    viewMode,
    setViewMode,
    applyQuickView,
  } = usePainelFilters(requisicoes);

  const { sortConfig, handleSort, sortedRequisicoes } = useSorting(filteredRequisicoes);
  const { paginatedItems, pagination, goToPage, changePageSize } = usePagination(sortedRequisicoes, 25);

  useEffect(() => {
    if (!authLoading && rolesLoaded) {
      if (!user) navigate("/auth");
    }
  }, [authLoading, rolesLoaded, user, navigate]);

  const fetchRequisicoes = useCallback(
    async (silent = false) => {
      try {
        if (!silent) setIsLoading(true);
        setIsRefreshing(true);

        const { data, error } = await supabase
          .from("requisicoes")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;

        const requisicaoData = (data || []) as Requisicao[];
        setRequisicoes(requisicaoData);

        const newStats: RequisicaoStats = {
          total: requisicaoData.length,
          pendente: 0,
          em_analise: 0,
          aprovado: 0,
          cotando: 0,
          comprado: 0,
          rejeitado: 0,
        };
        requisicaoData.forEach((req) => {
          if (req.status in newStats) newStats[req.status as keyof RequisicaoStats]++;
        });
        setStats(newStats);
      } catch (error) {
        console.error("Error fetching requisitions:", error);
        if (!silent) toast({ title: "Erro", description: "Falha ao carregar requisições.", variant: "destructive" });
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    if (user) fetchRequisicoes();
  }, [user, fetchRequisicoes]);

  useEffect(() => {
    if (!user) return;
    const interval = setInterval(() => fetchRequisicoes(true), AUTO_REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [user, fetchRequisicoes]);

  // Realtime notifications - for solicitantes (status changes) and staff (new requisitions)
  // Must be called unconditionally to respect rules of hooks
  useRealtimeNotifications({
    userEmail: profile?.email || null,
    enabled: !!profile?.email,
    onDataChange: useCallback(() => fetchRequisicoes(true), [fetchRequisicoes]),
    isStaff: !!isStaff,
  });

  const formatCurrency = (value: number | null | undefined) => {
    if (value == null) return "-";
    return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  };

  const sendNotification = async (req: Requisicao) => {
    try {
      await supabase.functions.invoke("send-notification", {
        body: {
          to: req.solicitante_email,
          solicitante_nome: req.solicitante_nome,
          item_nome: req.item_nome,
          protocolo: req.protocolo,
          status: req.status,
          comprador_nome: req.comprador_nome,
          previsao_entrega: req.previsao_entrega,
        },
      });
      toast({ title: "E-mail enviado" });
    } catch (err) {
      console.error("Error sending notification:", err);
    }
  };

  const handleViewDetails = (req: Requisicao) => {
    navigate(`/painel/${req.id}`);
  };

  const hasActiveFilters =
    filters.search !== "" ||
    filters.status.length > 0 ||
    filters.comprador !== "all" ||
    filters.setor !== "all" ||
    filters.prioridade.length > 0 ||
    filters.empresa.length > 0 ||
    filters.dateFrom !== "" ||
    filters.dateTo !== "" ||
    filters.deliveryFilter !== "all";

  if (authLoading || !rolesLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[hsl(var(--surface-2))]">
        <div className="spinner w-8 h-8 border-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[hsl(var(--surface-2))]">

      <main className="page-shell py-8">
        <div className="page-header !pt-0 !pb-6">
          <h1 className="page-title">{isReadOnly ? "Minhas requisições" : "Painel de requisições"}</h1>
          <p className="page-subtitle">
            {isReadOnly
              ? "Acompanhe o andamento das suas solicitações de compra."
              : "Visão consolidada do fluxo de compras e indicadores operacionais."}
          </p>
        </div>

        {isReadOnly && (
          <div className="mb-6 px-4 py-3 surface-card flex items-center gap-2.5 text-secondary-fg">
            <FileText className="w-4 h-4 text-info shrink-0" strokeWidth={1.75} />
            <span className="text-[13px]">
              <strong className="font-medium">Modo visualização:</strong> Você está vendo apenas as suas requisições.
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 2xl:grid-cols-7 gap-3 mb-8">
          <StatsCard loading={isLoading} title="Total" value={stats.total} icon={FileText} />
          <StatsCard loading={isLoading} title="Pendentes" value={stats.pendente} variant="warning" icon={Clock} />
          <StatsCard loading={isLoading} title="Em Análise" value={stats.em_analise} variant="info" icon={TrendingUp} />
          <StatsCard loading={isLoading} title="Aprovados" value={stats.aprovado} variant="success" icon={CheckCircle} />
          <StatsCard loading={isLoading} title="Cotando" value={stats.cotando} variant="primary" icon={Package} />
          <StatsCard loading={isLoading} title="Comprados" value={stats.comprado} variant="success" icon={ShoppingCart} />
          <StatsCard loading={isLoading} title="Rejeitados" value={stats.rejeitado} variant="danger" icon={XCircle} />
        </div>

        <Tabs defaultValue="requisicoes" className="space-y-5">
          <TabsList className="bg-[hsl(var(--surface-3))]/60 border border-[hsl(var(--border-subtle))] p-1 h-10 text-tertiary-fg">
            <TabsTrigger
              value="requisicoes"
              className="gap-2 text-[13px] rounded-md data-[state=active]:bg-card data-[state=active]:text-primary data-[state=active]:shadow-[var(--shadow-elegant-sm)]"
            >
              <FileText className="w-4 h-4" strokeWidth={1.75} />
              {isReadOnly ? "Minhas Requisições" : "Requisições"}
            </TabsTrigger>
            {!isReadOnly && (
              <TabsTrigger
                value="dashboard"
                className="gap-2 text-[13px] rounded-md data-[state=active]:bg-card data-[state=active]:text-primary data-[state=active]:shadow-[var(--shadow-elegant-sm)]"
              >
                <DollarSign className="w-4 h-4" strokeWidth={1.75} />
                Dashboard
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="requisicoes" className="space-y-0">
            <div className="surface-card overflow-hidden">

              <FiltersBar
                filters={filters}
                onFilterChange={updateFilter}
                onReset={resetFilters}
                onRefresh={() => fetchRequisicoes()}
                isRefreshing={isRefreshing}
                savedFilters={savedFilters}
                onSaveFilter={saveFilter}
                onLoadFilter={loadFilter}
                onDeleteFilter={deleteFilter}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                resultCount={filteredRequisicoes.length}
                totalCount={requisicoes.length}
                onQuickView={applyQuickView}
                exportRequisicoes={sortedRequisicoes}
                readOnly={isReadOnly}
              />

              <RequisicaoTable
                requisicoes={paginatedItems}
                isLoading={isLoading}
                viewMode={viewMode}
                selectedId={selectedRequisicao?.id || null}
                valorHistoryMap={valorHistoryMap}
                onSelect={setSelectedRequisicao}
                onViewDetails={handleViewDetails}
                onSendEmail={sendNotification}
                formatCurrency={formatCurrency}
                hasFilters={hasActiveFilters}
                sortConfig={sortConfig}
                onSort={handleSort}
                readOnly={isReadOnly}
                onUpdate={() => fetchRequisicoes(true)}
              />

              <PaginationControls pagination={pagination} onPageChange={goToPage} onPageSizeChange={changePageSize} />
            </div>
          </TabsContent>

          {!isReadOnly && (
            <TabsContent value="dashboard">
              <div className="surface-card p-5 sm:p-6">
                <GastosDashboard requisicoes={requisicoes} />
              </div>
            </TabsContent>
          )}
        </Tabs>
      </main>
    </div>
  );
}
