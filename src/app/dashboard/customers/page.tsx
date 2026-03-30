import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getBusinessScopedData } from "@/lib/services/dashboard-service";

export default async function CustomersPage() {
  const customers = await getBusinessScopedData<any>("customers", "id,full_name,email,phone,tags,total_visits,total_spend_cents,notes,updated_at");

  return (
    <Card>
      <CardHeader><CardTitle>Customer CRM</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <Input placeholder="Search customers (client-side filter placeholder)" />
        <Table>
          <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Visits</TableHead><TableHead>Spend</TableHead><TableHead>Tags</TableHead></TableRow></TableHeader>
          <TableBody>
            {customers.map((customer) => (
              <TableRow key={customer.id}>
                <TableCell>{customer.full_name}</TableCell>
                <TableCell>{customer.email}</TableCell>
                <TableCell>{customer.total_visits}</TableCell>
                <TableCell>${(customer.total_spend_cents / 100).toFixed(0)}</TableCell>
                <TableCell>{(customer.tags ?? []).join(", ") || "-"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
