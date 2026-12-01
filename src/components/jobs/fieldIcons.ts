import { Code, Handshake, Landmark, Megaphone, Palette, Users, type LucideIcon } from "lucide-react";
import type { JobField } from "@/config/fields";

export const FIELD_ICONS: Record<JobField, LucideIcon> = {
  tech: Code,
  design: Palette,
  marketing: Megaphone,
  finance: Landmark,
  sales: Handshake,
  hr: Users,
};
