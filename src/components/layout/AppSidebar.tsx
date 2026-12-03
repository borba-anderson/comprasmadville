import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  ShoppingCart,
  LayoutGrid,
  ScanSearch,
  Settings,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  Home,
  Activity,
  Plus,
  ListTodo,
  Columns3,
  FileSearch,
  Users,
  KeyRound,
  type LucideIcon,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface NavChild {
  title: string;
  url: string;
  icon: LucideIcon;
  show: boolean;
}

interface NavSection {
  id: string;
  label: string;
  icon: LucideIcon;
  items: NavChild[];
}

export function AppSidebar() {
  const { state, toggleSidebar } = useSidebar();
  const collapsed = state === "collapsed";
  const { pathname } = useLocation();
  const { isStaff, isAdmin } = useAuth();

  const sections: NavSection[] = [
    {
      id: "compras",
      label: "Compras",
      icon: ShoppingCart,
      items: [
        { title: "Início", url: "/", icon: Home, show: true },
        { title: "Operações", url: "/operacoes", icon: Activity, show: true },
        { title: "Nova requisição", url: "/requisicao", icon: Plus, show: true },
        { title: "Tasks", url: "/tasks", icon: ListTodo, show: true },
      ].filter((i) => i.show),
    },
    {
      id: "gestao",
      label: "Gestão",
      icon: LayoutGrid,
      items: [
        { title: "Painel", url: "/painel", icon: LayoutGrid, show: isStaff },
        { title: "Workspace", url: "/workspace", icon: Columns3, show: isStaff },
      ].filter((i) => i.show),
    },
    {
      id: "inteligencia",
      label: "Inteligência",
      icon: ScanSearch,
      items: [
        { title: "Cotação Inteligente", url: "/cotacao-inteligente", icon: FileSearch, show: isStaff },
        { title: "Auditoria", url: "/auditoria", icon: ScanSearch, show: isStaff },
      ].filter((i) => i.show),
    },
    {
      id: "conta",
      label: "Conta",
      icon: Settings,
      items: [
        { title: "Usuários", url: "/usuarios", icon: Users, show: isAdmin },
        { title: "Alterar senha", url: "/alterar-senha", icon: KeyRound, show: true },
      ].filter((i) => i.show),
    },
  ].filter((s) => s.items.length > 0);

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    compras: true,
    gestao: true,
    inteligencia: true,
    conta: false,
  });

  const isActive = (url: string) =>
    url === "/" ? pathname === "/" : pathname.startsWith(url);

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <Sidebar
      collapsible="icon"
      className="top-[var(--app-header-height,3.5rem)] bottom-0 !h-auto border-r border-sidebar-border bg-sidebar text-sidebar-foreground"
    >
      <SidebarContent className="gap-0 bg-sidebar px-0 py-3">
        {!collapsed && (
          <div className="px-4 pb-2.5 text-[11px] font-medium uppercase tracking-wider text-sidebar-foreground/50">
            Menu
          </div>
        )}

        {collapsed ? (
          <SidebarMenu className="gap-1 px-2">
            {sections.flatMap((section) =>
              section.items.map((item) => {
                const active = isActive(item.url);
                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      tooltip={item.title}
                      className="h-9 rounded-md text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-primary"
                    >
                      <NavLink to={item.url} end={item.url === "/"}>
                        <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })
            )}
          </SidebarMenu>
        ) : (
          <nav aria-label="Menu principal" className="flex flex-col">
            {sections.map((section) => {
              const hasActiveChild = section.items.some((i) => isActive(i.url));
              const isOpen = openSections[section.id] ?? hasActiveChild;
              const SectionIcon = section.icon;

              return (
                <div key={section.id} className="border-b border-sidebar-border/40 last:border-b-0">
                  <Button variant="ghost"
                    type="button"
                    onClick={() => toggleSection(section.id)}
                    aria-expanded={isOpen}
                    className={cn(
                      "flex h-10 w-full justify-start rounded-none items-center gap-3 px-4 py-2 text-left text-[13px] font-medium transition-colors",
                      isOpen
                        ? "text-sidebar-accent-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        : "text-sidebar-foreground/90 hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground"
                    )}
                  >
                    <SectionIcon className="h-4 w-4 shrink-0 text-sidebar-primary" strokeWidth={1.8} />
                    <span className="flex-1 truncate">{section.label}</span>
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 shrink-0 text-sidebar-foreground/60 transition-transform duration-200",
                        isOpen && "rotate-180"
                      )}
                    />
                  </Button>

                  {isOpen && (
                    <ul className="relative ml-6 border-l border-sidebar-border/70 py-1.5 pl-3 pr-2 space-y-0.5">
                      {section.items.map((item) => {
                        const active = isActive(item.url);
                        return (
                          <li key={item.url} className="relative">
                            <span
                              aria-hidden="true"
                              className="absolute -left-3 top-1/2 h-px w-2.5 bg-sidebar-border/70"
                            />
                            <NavLink
                              to={item.url}
                              end={item.url === "/"}
                              className={cn(
                                "flex items-center gap-2.5 rounded-md px-2 h-9 py-2 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                                active
                                  ? "font-semibold text-sidebar-accent-foreground bg-sidebar-primary/15 border-l-2 border-sidebar-primary"
                                  : "border-l-2 border-transparent text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
                              )}
                            >
                              <span
                                className={cn(
                                  "h-1.5 w-1.5 shrink-0 rounded-full border transition-colors",
                                  active
                                    ? "border-sidebar-primary bg-sidebar-primary"
                                    : "border-sidebar-primary/70 bg-transparent"
                                )}
                              />
                              <span className="truncate">{item.title}</span>
                            </NavLink>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </nav>
        )}
      </SidebarContent>

      <SidebarFooter className="bg-sidebar p-2">
        <Button variant="ghost"
          type="button"
          onClick={toggleSidebar}
          aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
          className={cn(
            "flex h-8 px-0 items-center justify-center rounded-md bg-sidebar-accent text-sidebar-foreground/80 transition-colors hover:text-sidebar-accent-foreground",
            collapsed ? "w-full" : "ml-auto w-9"
          )}
        >
          {collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
