import { format } from "date-fns";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SimpleBarChart } from "@/components/charts/simple-bar-chart";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { getDashboardData } from "@/lib/services/dashboard-service";
import { getBusinessInsights } from "@/lib/services/insights-service";

export default async function DashboardOverviewPage() {
  const data = await getDashboardData();
  const insights = await getBusinessInsights(data.membership.business_id);

  const chartData = data.bookingsToday.map((booking) => ({
    label: format(new Date(booking.starts_at), "HH:mm"),
    value: 1
  }));

  return (
    <div className="space-y-4">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card><CardHeader><CardTitle>Today bookings</CardTitle></CardHeader><CardContent><p className="text-3xl font-semibold">{data.bookingsToday.length}</p></CardContent></Card>
        <Card><CardHeader><CardTitle>Today revenue</CardTitle></CardHeader><CardContent><p className="text-3xl font-semibold">{formatCurrency(data.revenueToday / 100)}</p></CardContent></Card>
        <Card><CardHeader><CardTitle>Customers</CardTitle></CardHeader><CardContent><p className="text-3xl font-semibold">{data.customerCount}</p></CardContent></Card>
        <Card><CardHeader><CardTitle>Active staff</CardTitle></CardHeader><CardContent><p className="text-3xl font-semibold">{data.staff.filter((s) => s.active).length}</p></CardContent></Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Today timeline</CardTitle></CardHeader>
          <CardContent>{chartData.length > 0 ? <SimpleBarChart data={chartData} /> : <p className="text-sm text-muted-foreground">No bookings yet today.</p>}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>AI insights</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p><span className="font-medium">Most booked:</span> {insights.mostBookedService}</p>
            <p><span className="font-medium">Peak time:</span> {insights.peakBookingTime}</p>
            <p><span className="font-medium">Repeat customers:</span> {formatPercent(insights.repeatCustomerPercentage)}</p>
            <p><span className="font-medium">No-show rate:</span> {formatPercent(insights.noShowRate)}</p>
            <p><span className="font-medium">Common intent:</span> {insights.commonChatbotIntent}</p>
            <Badge>{insights.automationSuggestion}</Badge>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Upcoming bookings</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {data.upcomingBookings.map((b) => {
              const serviceName = Array.isArray(b.services) ? b.services[0]?.name ?? "Service" : (b.services as { name?: string } | null)?.name ?? "Service";
              const customerName = Array.isArray(b.customers)
                ? b.customers[0]?.full_name ?? "-"
                : (b.customers as { full_name?: string } | null)?.full_name ?? "-";

              return (
                <div key={b.id} className="flex items-center justify-between rounded-lg border p-2 text-sm">
                  <div>
                    <p className="font-medium">{serviceName}</p>
                    <p className="text-muted-foreground">{customerName}</p>
                  </div>
                  <p>{format(new Date(b.starts_at), "MMM d, HH:mm")}</p>
                </div>
              );
            })}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Automation activity</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {data.automationRuns.map((run) => (
              <div key={run.id} className="rounded-lg border p-2 text-sm">
                <p className="font-medium">{run.event_type}</p>
                <p className="text-muted-foreground">{run.status} · {format(new Date(run.created_at), "MMM d, HH:mm")}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
