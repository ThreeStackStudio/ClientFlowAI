import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDashboardData } from "@/lib/services/dashboard-service";

export default async function SettingsPage() {
  const data = await getDashboardData();

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle>Business profile</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p><span className="font-medium">Name:</span> {data.business?.name}</p>
          <p><span className="font-medium">Type:</span> {data.business?.type}</p>
          <p><span className="font-medium">Timezone:</span> {data.business?.timezone}</p>
          <p><span className="font-medium">Slug:</span> {data.business?.slug}</p>
          <p><span className="font-medium">Cancellation policy:</span> {data.business?.cancellation_policy ?? "-"}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Branding</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p><span className="font-medium">Primary color:</span> {data.business?.brand_primary}</p>
          <p><span className="font-medium">Secondary color:</span> {data.business?.brand_secondary}</p>
          <p className="text-muted-foreground">Logo upload is wired via Supabase Storage bucket (`business-logos`) and can be connected in `src/lib/services/storage-service.ts`.</p>
        </CardContent>
      </Card>
    </div>
  );
}
