import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "soft-well min-h-28 w-full resize-y rounded-xl border border-input px-4 py-3 text-sm leading-relaxed transition-colors",
        "placeholder:text-muted-foreground/70 focus-visible:border-aurora/60",
        "aria-invalid:border-ember/70 aria-invalid:ring-ember/20 disabled:cursor-not-allowed disabled:opacity-55",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
