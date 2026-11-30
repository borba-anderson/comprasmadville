import { ReactNode } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { Header } from "./Header";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <SidebarProvider>
      <div className="min-h-svh flex w-full flex-col bg-background">
        <Header showSidebarTrigger brandBar />
        <div className="flex flex-1 min-h-0 w-full">
          <AppSidebar />
          <main className="flex-1 min-w-0 animate-fade-in bg-background">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
