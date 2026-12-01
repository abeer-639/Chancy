import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "soft-well h-11 w-full min-w-0 rounded-xl border border-input px-4 text-sm transition-colors",
        "placeholder:text-muted-foreground/70 focus-visible:border-aurora/60",
        "aria-invalid:border-ember/70 aria-invalid:ring-ember/20 disabled:cursor-not-allowed disabled:opacity-55",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
