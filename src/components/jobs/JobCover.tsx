"use client";

import Image from "next/image";
import { useState } from "react";
import { useImageAvailable } from "@/components/media/AssetsProvider";
import type { JobField } from "@/config/fields";
import { cn } from "@/lib/utils";
import { FIELD_ICONS } from "./fieldIcons";

const DEFAULT_JOB_IMAGE = "/images/jobs/job-default.webp";

interface JobCoverProps {
  src?: string;
  field: JobField;
  className?: string;
  /** Real display width, so next/image can pick a suitable size. */
  sizes?: string;
}

/**
 * Job image. Uses the job's own image, then job-default.webp, then a gradient with the field icon.
 * Files that do not exist are never requested, so a missing image never causes a 404 or breaks the layout.
 */
export function JobCover({ src, field, className, sizes = "(min-width: 640px) 224px, 100vw" }: JobCoverProps) {
  const isAvailable = useImageAvailable();
  const [failed, setFailed] = useState<string | null>(null);
  const current = [src, DEFAULT_JOB_IMAGE].find((s): s is string => !!s && s !== failed && isAvailable(s));
  const Icon = FIELD_ICONS[field];

  return (
    <div className={cn("relative overflow-hidden bg-linear-to-br from-aurora/15 via-surface to-nebula/20", className)}>
      {current ? (
        <Image key={current} src={current} alt="" fill sizes={sizes} className="object-cover" onError={() => setFailed(current)} />
      ) : (
        <span className="absolute inset-0 grid place-items-center text-aurora/70">
          <Icon className="size-10" aria-hidden="true" />
        </span>
      )}
    </div>
  );
}
