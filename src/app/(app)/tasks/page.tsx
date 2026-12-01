import { getTranslations } from "next-intl/server";
import { TasksView } from "@/components/tasks/TasksView";

export async function generateMetadata() {
  const t = await getTranslations("nav");
  return { title: t("tasks") };
}

export default function TasksPage() {
  return <TasksView />;
}
