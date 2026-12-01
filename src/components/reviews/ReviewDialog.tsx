"use client";

import { LoaderCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { FormAlert } from "@/components/auth/FormAlert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatNumber } from "@/lib/format";
import { getErrorCode } from "@/services";
import { useAppState, useCurrentUser, useServices } from "@/store/AppStoreProvider";
import type { Locale } from "@/types";
import { StarRating, StarsDisplay } from "./StarRating";

const MAX_COMMENT = 300;

interface ReviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Rate the site. Writes through services.reviews into the existing ADD_REVIEW action. */
export function ReviewDialog({ open, onOpenChange }: ReviewDialogProps) {
  const t = useTranslations("reviews");
  const locale = useLocale() as Locale;
  const tv = useTranslations("validation");
  const tErrors = useTranslations("errors");
  const user = useCurrentUser();
  const { reviews } = useAppState();
  const services = useServices();

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [ratingError, setRatingError] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!user) return null;

  const mine = reviews.find((r) => r.userId === user.id);
  const count = reviews.length;
  const average = count ? reviews.reduce((sum, r) => sum + r.rating, 0) / count : 0;
  const starLabel = (n: number) => t("star", { n });

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!rating) {
      setRatingError(true);
      return;
    }
    setBusy(true);
    setServerError(null);
    try {
      await services.reviews.add({ userId: user.id, rating: rating as 1 | 2 | 3 | 4 | 5, comment });
      toast.success(t("sent"));
      onOpenChange(false);
    } catch (error) {
      setServerError(tErrors(getErrorCode(error)));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (busy ? undefined : onOpenChange(next))}>
      <DialogContent closeLabel={t("close")} className="max-w-md">
        <DialogHeader>
          <DialogTitle>{mine ? t("thanksTitle") : t("title")}</DialogTitle>
          <DialogDescription>{mine ? t("thanksText") : t("description")}</DialogDescription>
        </DialogHeader>

        {count ? (
          <p className="text-sm text-muted-foreground">
            {t("summary", { avg: formatNumber(Math.round(average * 10) / 10, locale), count })}
          </p>
        ) : null}

        {mine ? (
          <div className="flex items-center gap-3 text-sm">
            <StarsDisplay value={mine.rating} label={starLabel(mine.rating)} />
            <span>{t("yourRating", { stars: starLabel(mine.rating) })}</span>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="space-y-5">
            <div className="space-y-2">
              <p id="review-rating-label" className="text-sm font-medium">
                {t("ratingLabel")}
              </p>
              <StarRating
                value={rating}
                onChange={(next) => {
                  setRating(next);
                  setRatingError(false);
                }}
                label={t("ratingLabel")}
                starLabel={starLabel}
                invalid={ratingError}
                describedBy={ratingError ? "review-rating-error" : undefined}
              />
              {ratingError ? (
                <p id="review-rating-error" role="alert" className="text-xs text-ember">
                  {tv("ratingRequired")}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="review-comment">{t("comment")}</Label>
              <Textarea
                id="review-comment"
                value={comment}
                maxLength={MAX_COMMENT}
                onChange={(event) => setComment(event.target.value)}
                placeholder={t("commentPlaceholder")}
                className="min-h-24"
              />
            </div>

            <FormAlert message={serverError} />

            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
              {busy ? t("submitting") : t("submit")}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
