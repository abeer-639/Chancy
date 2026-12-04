import { BellRing, Briefcase, CheckCircle2, FileText, ListChecks, Sprout, Target } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { FadeIn, SlideIn } from "@/components/motion/Entrance";
import { Reveal } from "@/components/motion/Reveal";
import { StaggerItem, StaggerList } from "@/components/motion/Stagger";
import { MONTHLY_POINTS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { CompanyCta, HeroActions } from "./LandingActions";

const STEPS = ["one", "two", "three"] as const;

export function HowItWorks() {
  const t = useTranslations("landing");

  return (
    <section id="how" aria-labelledby="how-title" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6">
      <Reveal className="max-w-xl space-y-2">
        <h2 id="how-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
          {t("howTitle")}
        </h2>
        <p className="text-muted-foreground">{t("howText")}</p>
      </Reveal>

      <StaggerList as="ol" className="mt-10 grid gap-4 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <StaggerItem key={step}>
            <div className="glass lift h-full rounded-3xl p-6">
              <span className="soft-key grid size-9 place-items-center rounded-xl text-sm font-bold" aria-hidden="true">
                {index + 1}
              </span>
              <h3 className="mt-4 text-lg font-semibold">{t(`steps.${step}.title`)}</h3>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{t(`steps.${step}.text`)}</p>
            </div>
          </StaggerItem>
        ))}
      </StaggerList>
    </section>
  );
}

interface FeatureProps {
  icon: LucideIcon;
  title: string;
  text: string;
  className?: string;
  tone?: "glass" | "solid" | "well";
  badge?: string;
  side: "start" | "end";
}

function Feature({ icon: Icon, title, text, className, tone = "glass", badge, side }: FeatureProps) {
  return (
    <SlideIn as="li" from={side} delay={side === "end" ? 0.15 : 0} className={className}>
      <div
        className={cn(
          "relative flex h-full flex-col gap-3 rounded-3xl p-6",
          tone === "glass" && "glass lift",
          tone === "well" && "soft-well border border-line",
          tone === "solid" && "bg-aurora text-obsidian",
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <Icon className={cn("size-6", tone === "solid" ? "text-obsidian" : "text-aurora")} aria-hidden="true" />
          {badge ? (
            <span className="rounded-full bg-gold px-2.5 py-0.5 text-xs font-semibold text-[#17393b]">{badge}</span>
          ) : null}
        </div>
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className={cn("text-sm leading-7", tone === "solid" ? "text-obsidian/90" : "text-muted-foreground")}>
          {text}
        </p>
      </div>
    </SlideIn>
  );
}

export function Features() {
  const t = useTranslations("landing");

  return (
    <section
      id="features"
      aria-labelledby="features-title"
      className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6"
    >
      <Reveal className="max-w-xl space-y-2">
        <h2 id="features-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
          {t("featuresTitle")}
        </h2>
        <p className="text-muted-foreground">{t("featuresText")}</p>
      </Reveal>

      <ul className="mt-10 grid gap-4 md:grid-cols-6">
        <Feature
          side="start"
          icon={Target}
          title={t("features.fields.title")}
          text={t("features.fields.text")}
          className="md:col-span-4"
        />
        <Feature
          side="end"
          icon={Sprout}
          title={t("features.beginners.title")}
          text={t("features.beginners.text")}
          tone="solid"
          className="md:col-span-2"
        />
        <Feature
          side="start"
          icon={ListChecks}
          title={t("features.tasks.title")}
          text={t("features.tasks.text")}
          className="md:col-span-3"
        />
        <Feature
          side="end"
          icon={FileText}
          title={t("features.cv.title")}
          text={t("features.cv.text")}
          tone="well"
          badge={t("soon")}
          className="md:col-span-3"
        />
        <Feature
          side="start"
          icon={CheckCircle2}
          title={t("features.points.title")}
          text={t("features.points.text", { count: MONTHLY_POINTS })}
          className="md:col-span-3"
        />
        <Feature
          side="end"
          icon={BellRing}
          title={t("features.alerts.title")}
          text={t("features.alerts.text")}
          className="md:col-span-3"
        />
      </ul>
    </section>
  );
}

const COMPANY_POINTS = ["questions", "inbox", "decide", "discount"] as const;

export function ForCompanies() {
  const t = useTranslations("landing");

  return (
    <section
      id="companies"
      aria-labelledby="companies-title"
      className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6"
    >
      <FadeIn className="glass grid items-center gap-8 rounded-3xl p-6 sm:p-10 lg:grid-cols-2">
        <FadeIn delay={0.15} className="space-y-4">
          <Briefcase className="size-7 text-aurora" aria-hidden="true" />
          <h2 id="companies-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t("companiesTitle")}
          </h2>
          <p className="text-muted-foreground">{t("companiesText")}</p>
          <CompanyCta className="mt-2" />
        </FadeIn>

        <ul className="space-y-3">
          {COMPANY_POINTS.map((point, index) => (
            <FadeIn
              key={point}
              as="li"
              delay={0.3 + index * 0.1}
              className="soft-well flex items-start gap-3 rounded-2xl px-4 py-3 text-sm"
            >
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-aurora" aria-hidden="true" />
              <span>{t(`companyPoints.${point}`)}</span>
            </FadeIn>
          ))}
        </ul>
      </FadeIn>
    </section>
  );
}

export function FinalCta() {
  const t = useTranslations("landing");

  return (
    <section aria-labelledby="final-title" className="mx-auto w-full max-w-6xl px-4 py-16 text-center sm:px-6">
      <Reveal>
        <h2 id="final-title" className="text-3xl font-bold tracking-tight sm:text-4xl">
          {t("finalTitle")}
        </h2>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">{t("finalText")}</p>
        <HeroActions className="mt-8 flex flex-wrap justify-center gap-3" />
      </Reveal>
    </section>
  );
}
