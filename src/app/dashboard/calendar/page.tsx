import { format } from "date-fns";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getBusinessScopedData } from "@/lib/services/dashboard-service";

export default async function CalendarPage() {
  const bookings = await getBusinessScopedData<any>("bookings", "id,starts_at,status");

  return (
    <Card>
      <CardHeader><CardTitle>Calendar (Agenda)</CardTitle></CardHeader>
      <CardContent className="space-y-2">
        {bookings.sort((a, b) => +new Date(a.starts_at) - +new Date(b.starts_at)).map((booking) => (
          <div key={booking.id} className="flex items-center justify-between rounded-lg border p-3 text-sm">
            <p>{format(new Date(booking.starts_at), "EEEE, MMM d - HH:mm")}</p>
            <p className="text-muted-foreground">{booking.status}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
