import { PanelLayout } from '@/presentation/layouts/PanelLayout';
import PageGuard from '@/shared/guards/PageGuard';

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <PageGuard>
      <PanelLayout>{children}</PanelLayout>
    </PageGuard>
  );
}
