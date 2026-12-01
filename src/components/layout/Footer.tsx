"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { siteConfig } from "@/config/site";
import { Logo } from "@/components/shared/Logo";
import { useMountedOnOpen } from "@/hooks/useMountedOnOpen";
import { clearTaskProgress } from "@/lib/task-progress";
import { useServices } from "@/store/AppStoreProvider";
import type { Locale } from "@/types";

// The rating dialog loads and mounts only after the first click on "Rate the site".
const ReviewDialog = dynamic(() => import("@/components/reviews/ReviewDialog").then((mod) => mod.ReviewDialog));

const SOCIAL = [
  { key: "linkedin", label: "LinkedIn" },
  { key: "github", label: "GitHub" },
  { key: "x", label: "X" },
] as const;

export function Footer() {
  const t = useTranslations("footer");
  const locale = useLocale() as Locale;
  const services = useServices();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const reviewMounted = useMountedOnOpen(reviewOpen);

  const onReset = () => {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    services.system.resetDemo();
    clearTaskProgress();
    toast.success(t("resetDemoDone"));
    router.replace("/login");
  };

  const links = [
    { label: t("about"), href: "#" },
    { label: t("faq"), href: "#" },
    { label: t("contact"), href: "/contact" },
  ];

  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-xs space-y-3">
            <Logo animated={false} />
            <p className="text-sm leading-relaxed text-muted-foreground">{t("tagline")}</p>
          </div>
          <nav aria-label={t("linksLabel")} className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {links.map((link) => (
              <Link key={link.label} href={link.href} className="text-muted-foreground transition-colors hover:text-aurora">
                {link.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => setReviewOpen(true)}
              className="text-muted-foreground transition-colors hover:text-aurora"
            >
              {t("rateSite")}
            </button>
          </nav>
          <ul className="flex gap-2" aria-label={t("social")}>
            {SOCIAL.map((item) => (
              <li key={item.key}>
                <a
                  href={siteConfig.social[item.key]}
                  className="glass inline-block rounded-lg px-3 py-1.5 text-xs font-medium transition-colors hover:border-aurora/40 hover:text-aurora"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-xs text-muted-foreground">
          <p>
            © {new Date().getFullYear()} {siteConfig.name[locale]}. {t("rights")}
          </p>
          <button
            type="button"
            onClick={onReset}
            onBlur={() => setConfirming(false)}
            className="rounded-lg px-2 py-1 transition-colors hover:text-ember"
          >
            {confirming ? t("resetDemoConfirm") : t("resetDemo")}
          </button>
        </div>
      </div>
      {reviewMounted ? <ReviewDialog open={reviewOpen} onOpenChange={setReviewOpen} /> : null}
    </footer>
  );
}
