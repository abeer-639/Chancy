import { BellRing, Sprout } from "lucide-react";
import { useTranslations } from "next-intl";
import { HeroMedia } from "@/components/media/HeroMedia";
import { Reveal } from "@/components/motion/Reveal";
import { JOB_FIELDS } from "@/config/fields";
import { MAX_QUESTIONS, MONTHLY_POINTS } from "@/lib/constants";
import { HeroActions } from "./LandingActions";

const WAVES = [
  { d: "M0 70 C120 10 220 130 340 70 S560 10 700 70", opacity: 0.9, delay: "0s" },
  { d: "M0 105 C120 45 220 165 340 105 S560 45 700 105", opacity: 0.6, delay: "-1.5s" },
  { d: "M0 140 C120 80 220 200 340 140 S560 80 700 140", opacity: 0.4, delay: "-3s" },
];

export function LandingHero() {
  const t = useTranslations("landing");

  return (
    <section className="relative isolate overflow-hidden">
      <HeroMedia scrim className="-z-20" />
      <svg
        viewBox="0 0 700 210"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-2/5 w-full opacity-60"
      >
        <defs>
          <linearGradient id="landing-wave" x1="0" y1="0" x2="700" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" style={{ stopColor: "var(--aurora)" }} />
            <stop offset="1" style={{ stopColor: "var(--nebula)" }} />
          </linearGradient>
        </defs>
        {WAVES.map((wave) => (
          <path
            key={wave.d}
            d={wave.d}
            stroke="url(#landing-wave)"
            strokeWidth="3"
            strokeLinecap="round"
            opacity={wave.opacity}
            className="logo-wave"
            style={{ animationDelay: wave.delay }}
          />
        ))}
      </svg>

      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pb-24 pt-14 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:pb-32 lg:pt-24">
        <div className="space-y-8">
          <Reveal immediate className="space-y-5">
            <h1 className="text-4xl leading-[1.25] font-bold tracking-tight text-glow sm:text-5xl lg:text-6xl">
              {t("heroTitle")}
            </h1>
            <p className="max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">{t("heroText")}</p>
          </Reveal>

          <Reveal immediate delay={0.12}>
            <HeroActions className="flex flex-wrap items-center gap-3" />
          </Reveal>

          <Reveal immediate delay={0.24}>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <li>{t("factPoints", { count: MONTHLY_POINTS })}</li>
              <li>{t("factFields", { count: JOB_FIELDS.length })}</li>
              <li>{t("factQuestions", { count: MAX_QUESTIONS })}</li>
            </ul>
          </Reveal>
        </div>

        {/* A static preview of the real product: a job card and a status notification. */}
        <Reveal immediate delay={0.18} className="relative mx-auto w-full max-w-sm lg:max-w-none">
          <div aria-hidden="true">
            <div className="glass float-soft space-y-4 rounded-3xl p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-lg font-bold">{t("mockJobTitle")}</p>
                  <p className="text-sm text-muted-foreground">{t("mockJobMeta")}</p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-xs font-semibold text-[#17393b]">
                  <Sprout className="size-3.5" />
                  {t("mockBadge")}
                </span>
              </div>
              <p dir="ltr" className="text-start text-sm font-semibold text-aurora">
                $800 – $1,500
              </p>
            </div>

            <div className="glass -mt-3 me-6 ms-auto flex w-[88%] items-center gap-3 rounded-2xl p-4 shadow-lg">
              <span className="soft-well grid size-10 shrink-0 place-items-center rounded-xl text-aurora">
                <BellRing className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{t("mockNotice")}</p>
                <p className="text-xs text-muted-foreground">{t("mockNoticeMeta")}</p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
