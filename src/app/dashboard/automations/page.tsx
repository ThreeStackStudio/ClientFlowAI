import { format } from "date-fns";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getBusinessScopedData } from "@/lib/services/dashboard-service";

export default async function AutomationsPage() {
  const rules = await getBusinessScopedData<any>("automation_rules", "id,name,event_type,action_type,active,updated_at");
  const runs = await getBusinessScopedData<any>("automation_runs", "id,event_type,status,created_at");

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle>Automation rules</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Event</TableHead><TableHead>Action</TableHead><TableHead>Active</TableHead><TableHead>Updated</TableHead></TableRow></TableHeader>
            <TableBody>
              {rules.map((rule) => (
                <TableRow key={rule.id}>
                  <TableCell>{rule.name}</TableCell>
                  <TableCell>{rule.event_type}</TableCell>
                  <TableCell>{rule.action_type}</TableCell>
                  <TableCell>{rule.active ? "Yes" : "No"}</TableCell>
                  <TableCell>{format(new Date(rule.updated_at), "MMM d")}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Recent automation runs</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Event</TableHead><TableHead>Status</TableHead><TableHead>Time</TableHead></TableRow></TableHeader>
            <TableBody>
              {runs.map((run) => (
                <TableRow key={run.id}>
                  <TableCell>{run.event_type}</TableCell>
                  <TableCell>{run.status}</TableCell>
                  <TableCell>{format(new Date(run.created_at), "MMM d, HH:mm")}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
