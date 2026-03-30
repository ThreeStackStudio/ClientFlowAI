import Link from "next/link";

import { signInAction } from "@/app/actions/auth";
import { AuthShell } from "@/components/layout/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = (await searchParams).next ?? "/dashboard";

  return (
    <AuthShell title="Welcome back" description="Sign in to manage your business workflows." footer={<span>New here? <Link href="/signup" className="text-primary">Create account</Link></span>}>
      <form action={signInAction} className="space-y-3">
        <input type="hidden" name="next" value={next} />
        <div className="space-y-1"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" required /></div>
        <div className="space-y-1"><Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" required /></div>
        <Button className="w-full" type="submit">Sign in</Button>
      </form>
      <Link href="/forgot-password" className="mt-3 inline-block text-sm text-primary">Forgot password?</Link>
    </AuthShell>
  );
}
