import { cn } from "@/lib/utils";

const badgeVariants: Record<string, string> = {
  default: "bg-primary/10 text-primary",
  secondary: "bg-secondary text-secondary-foreground",
  success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
  warning: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  destructive: "bg-rose-500/15 text-rose-700 dark:text-rose-300"
};

export function Badge({ className, variant = "default", ...props }: React.ComponentProps<"span"> & { variant?: keyof typeof badgeVariants }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold", badgeVariants[variant], className)} {...props} />
  );
}
