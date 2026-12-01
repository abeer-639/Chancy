"use client";

import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useOptimisticToggle } from "@/hooks/useOptimisticToggle";
import { cn } from "@/lib/utils";
import { getErrorCode } from "@/services";
import { useAppState, useCurrentUser, useServices } from "@/store/AppStoreProvider";

/** Heart toggle for companies to save a received application. Same optimistic behavior as the job heart. */
export function ApplicationFavoriteButton({ applicationId, className }: { applicationId: string; className?: string }) {
  const t = useTranslations("received");
  const tErrors = useTranslations("errors");
  const user = useCurrentUser();
  const { favorites } = useAppState();
  const { favorites: service } = useServices();

  const saved =
    !!user && favorites.some((f) => f.userId === user.id && f.kind === "application" && f.targetId === applicationId);
  const { value, toggle } = useOptimisticToggle(
    saved,
    () => service.toggle(user!.id, "application", applicationId),
    (error) => toast.error(tErrors(getErrorCode(error))),
  );

  if (user?.role !== "company") return null;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={value}
      aria-label={value ? t("removeFavorite") : t("addFavorite")}
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-xl transition-all hover:bg-muted active:scale-90",
        value ? "text-ember" : "text-muted-foreground hover:text-foreground",
        className,
      )}
    >
      <Heart className={cn("size-5 transition-transform", value && "scale-110 fill-current")} aria-hidden="true" />
    </button>
  );
}
