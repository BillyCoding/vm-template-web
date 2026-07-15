import { PanelHeader } from '@/presentation/components/Header';
import { SidebarInset, SidebarProvider } from '@/shared/components/ui/sidebar';
import { PanelSidebar } from '@/presentation/components/Sidebar';

export function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex h-dvh w-full flex-col items-center overflow-hidden">
        <PanelHeader />
        <div
          className="flex h-full relative w-full max-w-[1980px]"
          style={{ height: `calc(100dvh - 56px)` }}
        >
          <PanelSidebar variant="inset" />
          <SidebarInset>
            <main
              style={{
                height: 'calc(100dvh - 56px)',
              }}
              className="flex h-full w-full justify-center relative"
            >
              <div className="flex h-full w-full self-center">{children}</div>
            </main>
          </SidebarInset>
        </div>
      </div>
    </SidebarProvider>
  );
}
