import { forgotPasswordAction } from "@/app/actions/auth";
import { AuthShell } from "@/components/layout/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPasswordPage() {
  return (
    <AuthShell title="Reset password" description="We will send a secure reset link to your email.">
      <form action={forgotPasswordAction} className="space-y-3">
        <div className="space-y-1"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" required /></div>
        <Button className="w-full" type="submit">Send reset link</Button>
      </form>
    </AuthShell>
  );
}
