import type { Application } from "@/types";
import { daysAgo } from "./helpers";

export function createApplications(now: Date): Application[] {
  return [
    {
      id: "a1",
      jobId: "j5",
      seekerId: "u-layla",
      answers: ["قدت حملة إطلاق تطبيق رفعت التسجيلات 40%.", "أبدأ بتحديد هدف الحملة ثم أوزع الميزانية على القنوات.", "Google Analytics وLooker Studio."],
      cvName: "cv-layla.pdf",
      status: "pending",
      createdAt: daysAgo(now, 6),
      updatedAt: daysAgo(now, 6),
    },
    {
      id: "a2",
      jobId: "j7",
      seekerId: "u-layla",
      answers: ["أطابق الأرصدة مع كشوف البنك وأراجع الفروقات.", "خطأ في ترحيل فاتورة مكررة."],
      cvName: "cv-layla.pdf",
      status: "shortlisted",
      createdAt: daysAgo(now, 3),
      updatedAt: daysAgo(now, 1),
    },
    {
      id: "a3",
      jobId: "j4",
      seekerId: "u-omar",
      answers: ["أعدت تصميم شعار مقهى قريب من بيتي."],
      cvName: "cv-omar.pdf",
      status: "pending",
      createdAt: daysAgo(now, 5),
      updatedAt: daysAgo(now, 5),
    },
    {
      id: "a4",
      jobId: "j2",
      seekerId: "u-omar",
      answers: ["موقع بسيط لعرض أعمالي.", "أريد أن أتعلم React أولاً."],
      cvName: "cv-omar.pdf",
      status: "shortlisted",
      createdAt: daysAgo(now, 2),
      updatedAt: daysAgo(now, 1),
    },
    {
      id: "a5",
      jobId: "j1",
      seekerId: "u-rana",
      answers: ["لوحة تحكم تحليلية بأداء عالٍ.", "أستخدم Context للحالة العامة وReact Query للبيانات.", "خلال أسبوعين."],
      cvName: "cv-rana.pdf",
      status: "pending",
      createdAt: daysAgo(now, 4),
      updatedAt: daysAgo(now, 4),
    },
    {
      id: "a6",
      jobId: "j2",
      seekerId: "u-yusuf",
      answers: ["متجر صغير بـ JavaScript.", "أريد أن أتعلم Git والعمل ضمن فريق."],
      cvName: "cv-yusuf.pdf",
      status: "pending",
      createdAt: daysAgo(now, 1),
      updatedAt: daysAgo(now, 1),
    },
  ];
}
