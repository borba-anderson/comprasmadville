import { ReactNode } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { Header } from "./Header";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <SidebarProvider className="fixed inset-0 h-dvh min-h-0 overflow-hidden [--app-header-height:3.5rem]">
      <div className="flex h-full min-h-0 min-w-0 w-full flex-col bg-background pt-[var(--app-header-height)]">
        <Header showSidebarTrigger brandBar />
        <div className="flex flex-1 min-h-0 min-w-0 w-full overflow-hidden [&>.peer>div:first-child]:h-full">
          <AppSidebar />
          <main className="h-full flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden overscroll-y-contain animate-fade-in bg-background">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
