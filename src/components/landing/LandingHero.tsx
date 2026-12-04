import { useTranslations } from "next-intl";
import { HeroMedia } from "@/components/media/HeroMedia";
import { Reveal } from "@/components/motion/Reveal";
import { JOB_FIELDS } from "@/config/fields";
import { MAX_QUESTIONS, MONTHLY_POINTS } from "@/lib/constants";
import { HeroActions } from "./LandingActions";

const WAVELENGTH = 350;
const VIEW_WIDTH = 700;

function wavePath(y: number, amplitude: number) {
  const half = WAVELENGTH / 2;
  const control = amplitude * 2;
  let d = `M0 ${y} Q${half / 2} ${y - control} ${half} ${y}`;
  for (let x = half * 2; x <= VIEW_WIDTH + WAVELENGTH; x += half) d += ` T${x} ${y}`;
  return d;
}

const WAVES = [
  { d: wavePath(70, 34), opacity: 0.9, duration: "14s", delay: "0s" },
  { d: wavePath(105, 30), opacity: 0.6, duration: "19s", delay: "-6s" },
  { d: wavePath(140, 26), opacity: 0.4, duration: "24s", delay: "-11s" },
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
          <mask id="landing-wave-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="700" height="210">
            {WAVES.map((wave) => (
              <path
                key={wave.d}
                d={wave.d}
                stroke="white"
                strokeWidth="3"
                strokeLinecap="round"
                opacity={wave.opacity}
                className="wave-travel"
                style={{ animationDuration: wave.duration, animationDelay: wave.delay }}
              />
            ))}
          </mask>
        </defs>
        <rect width="700" height="210" fill="url(#landing-wave)" mask="url(#landing-wave-mask)" />
      </svg>

      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pb-24 pt-14 sm:px-6 lg:pb-32 lg:pt-24">
        <div className="max-w-3xl space-y-8">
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
      </div>
    </section>
  );
}
