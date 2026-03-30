import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getBusinessScopedData } from "@/lib/services/dashboard-service";

export default async function ServicesPage() {
  const services = await getBusinessScopedData<any>("services", "id,name,duration_min,price_cents,buffer_min,active");

  return (
    <Card>
      <CardHeader><CardTitle>Services</CardTitle></CardHeader>
      <CardContent>
        <Table>
          <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Duration</TableHead><TableHead>Price</TableHead><TableHead>Buffer</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
          <TableBody>
            {services.map((service) => (
              <TableRow key={service.id}>
                <TableCell>{service.name}</TableCell>
                <TableCell>{service.duration_min} min</TableCell>
                <TableCell>${(service.price_cents / 100).toFixed(0)}</TableCell>
                <TableCell>{service.buffer_min} min</TableCell>
                <TableCell>{service.active ? "Active" : "Archived"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
