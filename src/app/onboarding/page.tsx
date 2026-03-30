"use client";

import { useState } from "react";

import { completeOnboardingAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const defaultServices = [
  { name: "Signature Service", durationMin: 60, priceCents: 7500, bufferMin: 10 },
  { name: "Quick Session", durationMin: 30, priceCents: 4500, bufferMin: 5 }
];

const defaultStaff = [
  { fullName: "Alex Morgan", email: "alex@business.com", roleTitle: "Senior Specialist" },
  { fullName: "Jordan Lee", email: "jordan@business.com", roleTitle: "Associate" }
];

export default function OnboardingPage() {
  const [servicesJson, setServicesJson] = useState(JSON.stringify(defaultServices, null, 2));
  const [staffJson, setStaffJson] = useState(JSON.stringify(defaultStaff, null, 2));

  return (
    <main className="section-container py-10">
      <Card className="mx-auto max-w-4xl">
        <CardHeader>
          <CardTitle>Set up your business workspace</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={completeOnboardingAction} className="grid gap-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1"><Label>Business name</Label><Input name="businessName" required placeholder="Lumiere Studio" /></div>
              <div className="space-y-1"><Label>Business type</Label><Input name="businessType" required placeholder="salon | gym | restaurant | service" defaultValue="salon" /></div>
              <div className="space-y-1"><Label>Business slug</Label><Input name="businessSlug" required placeholder="lumiere-studio" /></div>
              <div className="space-y-1"><Label>Time zone</Label><Input name="timezone" required defaultValue="America/Toronto" /></div>
              <div className="space-y-1"><Label>Primary color</Label><Input name="primaryColor" defaultValue="#4f46e5" /></div>
              <div className="space-y-1"><Label>Secondary color</Label><Input name="secondaryColor" defaultValue="#14b8a6" /></div>
            </div>

            <div className="space-y-1">
              <Label>Cancellation policy</Label>
              <Textarea name="cancellationPolicy" defaultValue="Cancellations must be made at least 24 hours before appointment time." />
            </div>

            <div className="space-y-2">
              <Label>Services (JSON)</Label>
              <Textarea value={servicesJson} onChange={(e) => setServicesJson(e.target.value)} />
              <input type="hidden" name="services" value={servicesJson} />
            </div>

            <div className="space-y-2">
              <Label>Staff (JSON)</Label>
              <Textarea value={staffJson} onChange={(e) => setStaffJson(e.target.value)} />
              <input type="hidden" name="staff" value={staffJson} />
            </div>

            <Button type="submit" className="w-full md:w-auto">Launch dashboard</Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
