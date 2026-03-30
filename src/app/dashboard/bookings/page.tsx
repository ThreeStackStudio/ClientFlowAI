import { format } from "date-fns";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getBusinessScopedData } from "@/lib/services/dashboard-service";

export default async function BookingsPage() {
  const bookings = await getBusinessScopedData<any>("bookings", "id,starts_at,ends_at,status,total_cents,notes");

  return (
    <Card>
      <CardHeader><CardTitle>Bookings</CardTitle></CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow><TableHead>Start</TableHead><TableHead>End</TableHead><TableHead>Status</TableHead><TableHead>Total</TableHead><TableHead>Notes</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {bookings.map((booking) => (
              <TableRow key={booking.id}>
                <TableCell>{format(new Date(booking.starts_at), "MMM d, HH:mm")}</TableCell>
                <TableCell>{format(new Date(booking.ends_at), "HH:mm")}</TableCell>
                <TableCell><Badge variant={booking.status === "cancelled" ? "warning" : "default"}>{booking.status}</Badge></TableCell>
                <TableCell>${(booking.total_cents / 100).toFixed(0)}</TableCell>
                <TableCell>{booking.notes ?? "-"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
