import { format } from "date-fns";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getBusinessScopedData } from "@/lib/services/dashboard-service";

export default async function ConversationsPage() {
  const conversations = await getBusinessScopedData<any>("conversations", "id,status,handoff_state,assigned_staff_id,created_at");

  return (
    <Card>
      <CardHeader><CardTitle>Conversations Inbox</CardTitle></CardHeader>
      <CardContent>
        <Table>
          <TableHeader><TableRow><TableHead>Status</TableHead><TableHead>Handoff</TableHead><TableHead>Assigned</TableHead><TableHead>Created</TableHead></TableRow></TableHeader>
          <TableBody>
            {conversations.map((conversation) => (
              <TableRow key={conversation.id}>
                <TableCell><Badge variant={conversation.status === "escalated" ? "warning" : "default"}>{conversation.status}</Badge></TableCell>
                <TableCell>{conversation.handoff_state}</TableCell>
                <TableCell>{conversation.assigned_staff_id ?? "Unassigned"}</TableCell>
                <TableCell>{format(new Date(conversation.created_at), "MMM d, HH:mm")}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
