"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "@/store/AppStoreProvider";

/**
 * The landing page (/) is the same page for everyone. These pieces only change their buttons:
 * a visitor sees sign-up / log-in, a signed-in user sees a single button into the app.
 */
export function HeaderActions() {
  const t = useTranslations("landing");
  const user = useCurrentUser();

  if (user) {
    return (
      <Link href="/jobs" className={cn(buttonVariants({ size: "sm" }))}>
        {t("goToApp")}
      </Link>
    );
  }
  return (
    <>
      <Link href="/login" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
        {t("login")}
      </Link>
      <Link href="/login?mode=signup" className={cn(buttonVariants({ size: "sm" }), "hidden sm:inline-flex")}>
        {t("signup")}
      </Link>
    </>
  );
}

/** Primary + secondary call to action used in the hero and at the bottom of the page. */
export function HeroActions({ className }: { className?: string }) {
  const t = useTranslations("landing");
  const user = useCurrentUser();

  return (
    <div className={className}>
      {user ? (
        <Link href="/jobs" className={cn(buttonVariants({ size: "lg" }))}>
          {t("goToApp")}
        </Link>
      ) : (
        <>
          <Link href="/login?mode=signup" className={cn(buttonVariants({ size: "lg" }))}>
            {t("heroPrimary")}
          </Link>
          <Link href="/login" className={cn(buttonVariants({ size: "lg", variant: "secondary" }))}>
            {t("heroSecondary")}
          </Link>
        </>
      )}
    </div>
  );
}

export function CompanyCta({ className }: { className?: string }) {
  const t = useTranslations("landing");
  const user = useCurrentUser();

  return (
    <Link
      href={user ? "/jobs" : "/login?mode=signup"}
      className={cn(buttonVariants({ variant: "secondary" }), className)}
    >
      {user ? t("goToApp") : t("companyCta")}
    </Link>
  );
}
