import { ThemeToggle } from "@/components/theme-toggle";

export function DashboardTopbar({ businessName }: { businessName: string }) {
  return (
    <header className="mb-4 flex items-center justify-between rounded-2xl border bg-card p-4">
      <div>
        <p className="text-xs uppercase tracking-widest text-muted-foreground">Active Workspace</p>
        <h1 className="text-lg font-semibold">{businessName}</h1>
      </div>
      <ThemeToggle />
    </header>
  );
}
