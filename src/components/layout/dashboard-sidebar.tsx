"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, Bot, Building2, LayoutDashboard, Users, Settings, ConciergeBell, Workflow, MessagesSquare, Shield } from "lucide-react";

import { cn } from "@/lib/utils";

const nav = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/bookings", label: "Bookings", icon: ConciergeBell },
  { href: "/dashboard/calendar", label: "Calendar", icon: Calendar },
  { href: "/dashboard/customers", label: "Customers", icon: Users },
  { href: "/dashboard/services", label: "Services", icon: Building2 },
  { href: "/dashboard/staff", label: "Staff", icon: Users },
  { href: "/dashboard/conversations", label: "Conversations", icon: MessagesSquare },
  { href: "/dashboard/automations", label: "Automations", icon: Workflow },
  { href: "/dashboard/ai-settings", label: "AI Settings", icon: Bot },
  { href: "/dashboard/settings", label: "Business Settings", icon: Settings },
  { href: "/admin", label: "Platform Admin", icon: Shield }
];

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="glass hidden h-[calc(100vh-2rem)] w-64 flex-col rounded-2xl border p-4 lg:flex">
      <Link href="/dashboard" className="mb-6 flex items-center gap-2 px-2">
        <div className="rounded-lg bg-primary/10 p-2 text-primary">
          <Bot className="h-5 w-5" />
        </div>
        <div>
          <p className="font-semibold">LocalFlowAI</p>
          <p className="text-xs text-muted-foreground">Business Console</p>
        </div>
      </Link>
      <nav className="space-y-1">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                active ? "bg-primary text-primary-foreground" : "hover:bg-secondary"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
