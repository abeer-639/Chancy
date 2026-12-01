import type { User } from "@/types";
import { getPeriodKey } from "@/lib/format";
import { daysAgo } from "./helpers";

export const DEMO_PASSWORD = "demo1234";

export function createUsers(now: Date): User[] {
  const periodKey = getPeriodKey(now);
  const emptyProfile = { skills: [], links: {} };

  return [
    {
      id: "u-layla",
      role: "seeker",
      email: "seeker@chancy.demo",
      password: DEMO_PASSWORD,
      field: "tech",
      firstName: "ليلى",
      lastName: "الحداد",
      isBeginner: false,
      points: {
        balance: 3,
        periodKey,
        log: [
          { id: "pl-1", delta: -1, reason: "apply", at: daysAgo(now, 6), jobId: "j5" },
          { id: "pl-2", delta: -1, reason: "apply", at: daysAgo(now, 3), jobId: "j7" },
        ],
      },
      seekerProfile: {
        bio: "مطوّرة واجهات بخبرة أربع سنوات في React.",
        skills: ["React", "TypeScript", "Tailwind"],
        links: { github: "https://github.com/" },
        defaultCvName: "cv-layla.pdf",
      },
    },
    {
      id: "u-omar",
      role: "seeker",
      email: "beginner@chancy.demo",
      password: DEMO_PASSWORD,
      field: "design",
      firstName: "عمر",
      lastName: "خليل",
      isBeginner: true,
      points: {
        balance: 3,
        periodKey,
        log: [
          { id: "pl-3", delta: -1, reason: "apply", at: daysAgo(now, 5), jobId: "j4" },
          { id: "pl-4", delta: -1, reason: "apply", at: daysAgo(now, 2), jobId: "j2" },
        ],
      },
      seekerProfile: { ...emptyProfile, skills: ["Figma"] },
    },
    {
      id: "u-rana",
      role: "seeker",
      email: "rana@chancy.demo",
      password: DEMO_PASSWORD,
      field: "marketing",
      firstName: "رنا",
      lastName: "سعيد",
      isBeginner: false,
      points: {
        balance: 4,
        periodKey,
        log: [{ id: "pl-5", delta: -1, reason: "apply", at: daysAgo(now, 4), jobId: "j1" }],
      },
      seekerProfile: emptyProfile,
    },
    {
      id: "u-yusuf",
      role: "seeker",
      email: "yusuf@chancy.demo",
      password: DEMO_PASSWORD,
      field: "tech",
      firstName: "يوسف",
      lastName: "منصور",
      isBeginner: true,
      points: {
        balance: 4,
        periodKey,
        log: [{ id: "pl-6", delta: -1, reason: "apply", at: daysAgo(now, 1), jobId: "j2" }],
      },
      seekerProfile: emptyProfile,
    },
    {
      id: "u-nova",
      role: "company",
      email: "company@chancy.demo",
      password: DEMO_PASSWORD,
      field: "tech",
      companyName: "Nova Labs",
      companyProfile: {
        description: "استوديو منتجات رقمية يبني أدوات للفرق الصغيرة.",
        website: "https://nova.example",
        size: "11-50",
        location: "دمشق",
        subscriptionActive: true,
      },
    },
    {
      id: "u-pixel",
      role: "company",
      email: "pixel@chancy.demo",
      password: DEMO_PASSWORD,
      field: "design",
      companyName: "Pixelhouse",
      companyProfile: { subscriptionActive: true },
    },
    {
      id: "u-orbit",
      role: "company",
      email: "orbit@chancy.demo",
      password: DEMO_PASSWORD,
      field: "marketing",
      companyName: "Orbit Marketing",
      companyProfile: { subscriptionActive: true },
    },
    {
      id: "u-ledger",
      role: "company",
      email: "ledger@chancy.demo",
      password: DEMO_PASSWORD,
      field: "finance",
      companyName: "Ledgerly",
      companyProfile: { subscriptionActive: true },
    },
  ];
}
