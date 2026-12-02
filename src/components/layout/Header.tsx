import { Link, useLocation } from "react-router-dom";
import { LogOut, User, Users, KeyRound, Search, LayoutGrid, Home, Plus, Activity, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "./Logo";
import { NotificationBell } from "./NotificationBell";
import { useAuth } from "@/contexts/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { CommandPalette, useCommandPalette } from "./CommandPalette";
import { ThemeToggle } from "./ThemeToggle";
import { cn } from "@/lib/utils";


interface HeaderProps {
  showSidebarTrigger?: boolean;
  /** Em telas com sidebar, esconde a navegação duplicada do topo */
  compact?: boolean;
  /** Barra superior corporativa full-width com identidade GMAD */
  brandBar?: boolean;
}

export function Header({ showSidebarTrigger = false, compact = false, brandBar = false }: HeaderProps) {
  const { user, profile, roles, signOut, isStaff, isAdmin } = useAuth();
  const { pathname } = useLocation();
  const { open, setOpen } = useCommandPalette();

  const getRoleBadge = () => {
    if (roles.includes("admin")) return "Admin";
    if (roles.includes("gerente")) return "Gestor";
    if (roles.includes("comprador")) return "Comprador";
    return "Solicitante";
  };

  const navItems = [
    { to: "/", label: "Início", icon: Home, show: !!user },
    { to: "/operacoes", label: "Operações", icon: Activity, show: !!user },
    { to: "/painel", label: "Painel", icon: LayoutGrid, show: isStaff },
    { to: "/requisicao", label: "Nova requisição", icon: Plus, show: !!user },
  ].filter((i) => i.show);

  const isActive = (to: string) => (to === "/" ? pathname === "/" : pathname.startsWith(to));

  return (
    <>
      {!brandBar && <div aria-hidden="true" className="h-16 shrink-0" />}
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 w-full",
          brandBar
            ? "bg-primary text-primary-foreground shadow-sm"
            : "border-b border-[hsl(var(--border-subtle))] ios-material"
        )}
      >
        <div
          className={cn(
            "flex items-center gap-2 px-3 sm:gap-3 sm:px-5 lg:px-6 safe-x",
            brandBar ? "h-[var(--app-header-height,3.5rem)]" : "h-16"
          )}
        >
          {showSidebarTrigger && (
            <SidebarTrigger
              className={cn(
                "mr-0 h-9 w-9 sm:mr-1",
                brandBar && "md:hidden text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground"
              )}
              aria-label="Abrir ou recolher menu"
            />
          )}


          {brandBar && (
            <Link to="/" className="flex items-center gap-2.5 min-w-0 shrink-0">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary-foreground/95 p-1 shadow-sm">
                <img
                  src="/lovable-uploads/90e07f8d-0f0d-44f4-b552-1973a3a1c498.png"
                  alt="GMAD"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="hidden sm:flex flex-col leading-none">
                <span className="font-display text-[15px] font-bold tracking-tight text-primary-foreground">
                  GMAD
                </span>
                <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-primary-foreground/80">
                  Central de Compras
                </span>
              </div>
            </Link>
          )}

          {!compact && !brandBar && (
            <Link to="/" className="flex items-center gap-2 min-w-0 max-w-[52%] sm:max-w-none overflow-hidden">
              <Logo size="sm" showText={true} />
            </Link>

          )}

          {/* Primary nav — desktop (oculta quando há sidebar) */}
          {user && !compact && !brandBar && (
            <nav className="hidden md:flex items-center gap-1 ml-8">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={cn(
                      "relative inline-flex items-center gap-2 px-3.5 h-9 rounded-full text-[14px] font-semibold tracking-[-0.01em] transition-all duration-200 ios-press",
                      active
                        ? "text-primary bg-primary/10"
                        : "text-tertiary-fg hover:text-primary-fg hover:bg-[hsl(var(--surface-2))]"
                    )}
                  >
                    <Icon className={cn("w-4 h-4", active ? "opacity-90" : "opacity-60")} strokeWidth={1.75} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          )}

          <div className="flex-1" />

          <div className="flex items-center gap-1.5 sm:gap-2">
            {user && (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setOpen(true)}
                  className={cn(
                    "h-9 w-9 shrink-0 rounded-full px-0 sm:w-[clamp(180px,24vw,300px)] sm:justify-start sm:rounded-lg sm:px-3",
                    brandBar
                      ? "bg-primary-foreground/15 text-primary-foreground/90 hover:bg-primary-foreground/25 hover:text-primary-foreground"
                      : "bg-[hsl(var(--surface-inset))] text-[hsl(var(--text-tertiary))] hover:bg-[hsl(var(--surface-3))]"
                  )}
                  aria-label="Buscar"
                >
                  <Search className="h-4 w-4 shrink-0" />
                  <span className="hidden truncate text-[13px] font-normal sm:inline">Buscar no sistema</span>
                  <span className="ml-auto hidden items-center gap-0.5 lg:inline-flex">
                    <kbd className={cn(brandBar ? "rounded bg-primary-foreground/20 px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground" : "kbd-premium")}>⌘</kbd>
                    <kbd className={cn(brandBar ? "rounded bg-primary-foreground/20 px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground" : "kbd-premium")}>K</kbd>
                  </span>
                </Button>

                <div className={cn(brandBar && "[&_button]:text-primary-foreground [&_button]:hover:bg-primary-foreground/15")}>
                  <ThemeToggle />
                </div>
                <div className={cn(brandBar && "[&_button]:text-primary-foreground [&_button]:hover:bg-primary-foreground/15")}>
                  <NotificationBell />
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className={cn(
                        "gap-2 h-9 px-2",
                        brandBar && "text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground"
                      )}
                    >
                      <div
                        className={cn(
                          "w-7 h-7 rounded-full flex items-center justify-center",
                          brandBar ? "bg-primary-foreground text-primary" : "bg-primary/10 text-primary"
                        )}
                      >
                        <User className="w-3.5 h-3.5" />
                      </div>
                      <span className="hidden md:inline-block font-medium text-[13px]">
                        {profile?.nome?.split(" ")[0] || user.email}
                      </span>
                      {brandBar && <ChevronDown className="hidden md:inline-block h-3.5 w-3.5 opacity-80" />}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-60">
                    <DropdownMenuLabel>
                      <div className="flex flex-col gap-1">
                        <span className="text-[13px]">{profile?.nome || "Usuário"}</span>
                        <span className="text-xs text-tertiary-fg font-normal">{user.email}</span>
                        <span className="mt-1 text-[10px] font-semibold tracking-wide uppercase px-1.5 py-0.5 bg-primary/10 text-primary rounded w-fit">
                          {getRoleBadge()}
                        </span>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {isStaff && (
                      <DropdownMenuItem asChild className="md:hidden">
                        <Link to="/painel">Painel administrativo</Link>
                      </DropdownMenuItem>
                    )}
                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link to="/usuarios" className="flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          Gestão de usuários
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onSelect={() => setOpen(true)}>
                      <Search className="w-4 h-4 mr-2" />
                      Buscar
                      <span className="ml-auto inline-flex items-center gap-0.5">
                        <kbd className="kbd-premium">⌘</kbd>
                        <kbd className="kbd-premium">K</kbd>
                      </span>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/alterar-senha" className="flex items-center gap-2">
                        <KeyRound className="w-4 h-4" />
                        Alterar senha
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={signOut} className="text-destructive">
                      <LogOut className="w-4 h-4 mr-2" />
                      Sair
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}

            {!user && (
              <div className="flex items-center gap-2">
                <Button variant="ghost" asChild size="sm">
                  <Link to="/auth">Entrar</Link>
                </Button>
                <Button asChild size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                  <Link to="/requisicao">Fazer Solicitação</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      {user && <CommandPalette open={open} onOpenChange={setOpen} />}
    </>
  );
}
