"use client";

import { ArrowDown, PlusCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { HeroMedia } from "@/components/media/HeroMedia";
import { CountUp } from "@/components/motion/CountUp";
import { WelcomeBanner } from "@/components/shared/WelcomeBanner";
import { buttonVariants } from "@/components/ui/button";
import { JOB_FIELDS } from "@/config/fields";
import { cn } from "@/lib/utils";
import { useAppState, useCurrentUser } from "@/store/AppStoreProvider";

const WAVES = [
  { d: "M0 70 C120 10 220 130 340 70 S560 10 700 70", opacity: 0.9, delay: "0s" },
  { d: "M0 105 C120 45 220 165 340 105 S560 45 700 105", opacity: 0.6, delay: "-1.5s" },
  { d: "M0 140 C120 80 220 200 340 140 S560 80 700 140", opacity: 0.4, delay: "-3s" },
];

export function HomeHero() {
  const t = useTranslations("home");
  const user = useCurrentUser();
  const { jobs } = useAppState();
  const open = jobs.filter((j) => j.status === "open");
  const stats = [
    { label: t("statOpen"), value: open.length },
    { label: t("statBeginner"), value: open.filter((j) => j.isBeginnerFriendly).length },
    { label: t("statFields"), value: JOB_FIELDS.length },
  ];

  return (
    <div className="glass relative overflow-hidden rounded-3xl p-6 sm:p-10">
      <HeroMedia />
      <div className="from-obsidian/85 via-obsidian/60 absolute inset-0 bg-linear-to-br to-transparent" aria-hidden="true" />
      <svg
        viewBox="0 0 700 210"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 w-full opacity-60"
      >
        <defs>
          <linearGradient id="hero-wave" x1="0" y1="0" x2="700" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" style={{ stopColor: "var(--aurora)" }} />
            <stop offset="1" style={{ stopColor: "var(--nebula)" }} />
          </linearGradient>
        </defs>
        {WAVES.map((wave) => (
          <path
            key={wave.d}
            d={wave.d}
            stroke="url(#hero-wave)"
            strokeWidth="3"
            strokeLinecap="round"
            opacity={wave.opacity}
            className="logo-wave"
            style={{ animationDelay: wave.delay }}
          />
        ))}
      </svg>

      <div className="relative space-y-8">
        <WelcomeBanner />

        <div className="flex flex-wrap items-center gap-3">
          <a href="#jobs" className={cn(buttonVariants({ size: "lg" }))}>
            <ArrowDown aria-hidden="true" />
            {t("ctaBrowse")}
          </a>
          {user?.role === "company" ? (
            <Link href="/company/new-job" className={cn(buttonVariants({ size: "lg", variant: "secondary" }))}>
              <PlusCircle aria-hidden="true" />
              {t("ctaPost")}
            </Link>
          ) : null}
        </div>

        <dl className="grid max-w-md grid-cols-3 gap-3">
          {stats.map((stat) => (
            <div key={stat.label} className="soft-well rounded-2xl px-3 py-3 text-center">
              <dt className="text-xs text-muted-foreground">{stat.label}</dt>
              <dd className="aurora-text text-2xl font-bold tabular-nums">
                <CountUp value={stat.value} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
