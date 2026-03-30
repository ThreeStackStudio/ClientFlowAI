import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getBusinessScopedData } from "@/lib/services/dashboard-service";

export default async function AISettingsPage() {
  const settings = (await getBusinessScopedData<any>("ai_settings", "tone,greeting,escalation_threshold,allowed_actions"))[0];

  return (
    <Card>
      <CardHeader><CardTitle>AI Assistant Settings</CardTitle></CardHeader>
      <CardContent className="space-y-3 text-sm">
        <p><span className="font-medium">Tone:</span> {settings?.tone ?? "friendly"}</p>
        <p><span className="font-medium">Greeting:</span> {settings?.greeting ?? "Welcome!"}</p>
        <p><span className="font-medium">Escalation threshold:</span> {settings?.escalation_threshold ?? 2}</p>
        <p><span className="font-medium">Allowed actions:</span> {(settings?.allowed_actions ?? []).join(", ")}</p>
      </CardContent>
    </Card>
  );
}
