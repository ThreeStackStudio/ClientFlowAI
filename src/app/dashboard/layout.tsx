import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { DashboardTopbar } from "@/components/layout/dashboard-topbar";
import { getDashboardData } from "@/lib/services/dashboard-service";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const data = await getDashboardData();

  return (
    <div className="section-container py-4 lg:py-8">
      <div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
        <DashboardSidebar />
        <main>
          <DashboardTopbar businessName={data.business?.name ?? "Your Business"} />
          {children}
        </main>
      </div>
    </div>
  );
}
