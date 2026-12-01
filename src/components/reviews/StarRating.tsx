"use client";

import { Star } from "lucide-react";
import { RadioGroup } from "radix-ui";
import { cn } from "@/lib/utils";

const STARS = [1, 2, 3, 4, 5] as const;

interface StarRatingProps {
  value: number;
  onChange: (value: 1 | 2 | 3 | 4 | 5) => void;
  label: string;
  starLabel: (n: number) => string;
  invalid?: boolean;
  describedBy?: string;
}

/** Five-star picker built on a radio group, so arrow keys and screen readers work as expected. */
export function StarRating({ value, onChange, label, starLabel, invalid, describedBy }: StarRatingProps) {
  return (
    <RadioGroup.Root
      value={value ? String(value) : ""}
      onValueChange={(next) => onChange(Number(next) as 1 | 2 | 3 | 4 | 5)}
      aria-label={label}
      aria-invalid={invalid}
      aria-describedby={describedBy}
      orientation="horizontal"
      className="flex gap-1"
    >
      {STARS.map((n) => (
        <RadioGroup.Item
          key={n}
          value={String(n)}
          aria-label={starLabel(n)}
          className="rounded-lg p-1 transition-transform duration-150 hover:scale-110 active:scale-95"
        >
          <Star
            className={cn("size-8 transition-colors", n <= value ? "fill-gold text-aurora" : "text-muted-foreground")}
            aria-hidden="true"
          />
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}

/** Read-only stars. */
export function StarsDisplay({ value, label, className }: { value: number; label: string; className?: string }) {
  return (
    <span role="img" aria-label={label} className={cn("inline-flex gap-0.5", className)}>
      {STARS.map((n) => (
        <Star key={n} className={cn("size-4", n <= value ? "fill-gold text-aurora" : "text-muted-foreground")} aria-hidden="true" />
      ))}
    </span>
  );
}
