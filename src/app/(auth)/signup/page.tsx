import Link from "next/link";

import { signUpAction } from "@/app/actions/auth";
import { AuthShell } from "@/components/layout/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SignupPage() {
  return (
    <AuthShell title="Create your account" description="Start your free LocalFlowAI trial." footer={<span>Already have an account? <Link href="/login" className="text-primary">Log in</Link></span>}>
      <form action={signUpAction} className="space-y-3">
        <div className="space-y-1"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" required /></div>
        <div className="space-y-1"><Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" required minLength={8} /></div>
        <Button className="w-full" type="submit">Create account</Button>
      </form>
    </AuthShell>
  );
}
