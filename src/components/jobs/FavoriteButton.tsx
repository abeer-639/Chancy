"use client";

import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useOptimisticToggle } from "@/hooks/useOptimisticToggle";
import { cn } from "@/lib/utils";
import { getErrorCode } from "@/services";
import { useAppState, useCurrentUser, useServices } from "@/store/AppStoreProvider";

interface FavoriteButtonProps {
  jobId: string;
  className?: string;
}

/** Heart toggle for seekers. Flips instantly with useOptimistic and rolls back if the request fails. */
export function FavoriteButton({ jobId, className }: FavoriteButtonProps) {
  const t = useTranslations("jobCard");
  const tErrors = useTranslations("errors");
  const user = useCurrentUser();
  const { favorites } = useAppState();
  const { favorites: favoritesService } = useServices();

  const saved = !!user && favorites.some((f) => f.userId === user.id && f.kind === "job" && f.targetId === jobId);
  const { value, toggle } = useOptimisticToggle(
    saved,
    () => favoritesService.toggle(user!.id, "job", jobId),
    (error) => toast.error(tErrors(getErrorCode(error))),
  );

  if (user?.role !== "seeker") return null;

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
