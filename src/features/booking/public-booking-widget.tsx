"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function PublicBookingWidget({
  businessSlug,
  businessId,
  services,
  staff
}: {
  businessSlug: string;
  businessId: string;
  services: { id: string; name: string; duration_min: number; price_cents: number }[];
  staff: { id: string; full_name: string }[];
}) {
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [staffId, setStaffId] = useState<string>("any");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState("");
  const [slots, setSlots] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const selectedService = useMemo(() => services.find((s) => s.id === serviceId), [serviceId, services]);

  async function loadSlots() {
    const qs = new URLSearchParams({
      businessSlug,
      serviceId,
      date,
      staffId: staffId === "any" ? "" : staffId
    });

    const res = await fetch(`/api/booking/slots?${qs.toString()}`);
    const json = await res.json();
    setSlots(json.slots ?? []);
    if (json.slots?.length > 0) setTime(json.slots[0]);
  }

  async function submitBooking(formData: FormData) {
    const payload = {
      businessSlug,
      businessId,
      serviceId,
      staffId: staffId === "any" ? null : staffId,
      date,
      time,
      customerName: String(formData.get("customerName") ?? ""),
      customerEmail: String(formData.get("customerEmail") ?? ""),
      customerPhone: String(formData.get("customerPhone") ?? ""),
      notes: String(formData.get("notes") ?? "")
    };

    const res = await fetch("/api/booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const json = await res.json();
    setMessage(res.ok ? "Booking confirmed!" : json.error ?? "Unable to create booking.");
  }

  return (
    <Card className="glass">
      <CardHeader><CardTitle>Book an appointment</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label>Service</Label>
            <Select value={serviceId} onValueChange={setServiceId}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {services.map((svc) => <SelectItem key={svc.id} value={svc.id}>{svc.name} · ${(svc.price_cents / 100).toFixed(0)}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Staff</Label>
            <Select value={staffId} onValueChange={setStaffId}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any available</SelectItem>
                {staff.map((member) => <SelectItem key={member.id} value={member.id}>{member.full_name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Date</Label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="flex items-end">
            <Button type="button" variant="secondary" className="w-full" onClick={loadSlots}>Find times</Button>
          </div>
        </div>

        {slots.length > 0 ? (
          <div>
            <Label>Available times</Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {slots.map((slot) => (
                <Button key={slot} type="button" variant={slot === time ? "default" : "outline"} onClick={() => setTime(slot)}>
                  {slot}
                </Button>
              ))}
            </div>
          </div>
        ) : null}

        <form action={submitBooking} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div><Label>Name</Label><Input name="customerName" required /></div>
            <div><Label>Email</Label><Input name="customerEmail" type="email" required /></div>
            <div><Label>Phone</Label><Input name="customerPhone" required /></div>
            <div><Label>Selected time</Label><Input value={time || "Pick a slot"} readOnly /></div>
          </div>
          <div><Label>Notes</Label><Textarea name="notes" placeholder={`Notes for ${selectedService?.name ?? "service"}`} /></div>
          <Button type="submit" className="w-full">Confirm booking</Button>
        </form>

        {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
      </CardContent>
    </Card>
  );
}
