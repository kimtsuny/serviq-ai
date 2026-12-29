import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { SidebarFooter } from "@/components/layout/SidebarFooter";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      dir="ltr"
      className="flex min-h-screen w-full flex-col overflow-x-clip bg-dashboard-bg text-foreground md:flex-row"
    >
      <Sidebar footer={<SidebarFooter />} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main dir="rtl" className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
