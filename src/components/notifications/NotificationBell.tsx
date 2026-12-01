"use client";

import { Bell } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import { NOTIFICATIONS_LIMIT } from "@/lib/constants";
import { formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAppState, useCurrentUser, useServices } from "@/store/AppStoreProvider";
import type { AppNotification, Locale } from "@/types";

export function NotificationBell() {
  const t = useTranslations("notifications");
  const tStatus = useTranslations("status");
  const locale = useLocale() as Locale;
  const user = useCurrentUser();
  const { notifications } = useAppState();
  const services = useServices();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  const mine = notifications.filter((n) => n.userId === user?.id).slice(0, NOTIFICATIONS_LIMIT);
  const unread = mine.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!user) return null;

  const describe = (n: AppNotification) => {
    const job = n.meta?.job ?? "";
    switch (n.kind) {
      case "status-changed":
        return t("kinds.status-changed", { job, status: tStatus(n.meta?.status ?? "pending") });
      case "points-renewed":
        return t("kinds.points-renewed", { count: n.meta?.count ?? "" });
      case "new-application":
        return t("kinds.new-application", { job });
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={unread > 0 ? `${t("open")}, ${t("unread", { count: unread })}` : t("open")}
        className="glass relative grid size-10 place-items-center rounded-xl transition-colors hover:border-aurora/40"
      >
        <Bell className="size-[18px]" aria-hidden="true" />
        {unread > 0 ? (
          <span className="absolute -end-1 -top-1 grid min-w-5 place-items-center rounded-full bg-aurora px-1 text-[11px] font-bold leading-5 text-obsidian shadow-[0_0_12px_var(--aurora)]">
            {unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          id={panelId}
          className="bg-popover absolute end-0 top-12 z-50 w-72 overflow-hidden rounded-2xl border border-line shadow-2xl shadow-black/20 dark:shadow-black/60"
        >
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-sm font-semibold">{t("title")}</h2>
            {unread > 0 ? (
              <button
                type="button"
                onClick={() => services.notifications.markAllRead(user.id)}
                className="text-xs text-aurora hover:underline"
              >
                {t("markAllRead")}
              </button>
            ) : null}
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {mine.length === 0 ? (
              <li className="px-4 py-8 text-center text-sm text-muted-foreground">{t("empty")}</li>
            ) : (
              mine.map((n) => (
                <li key={n.id} className={cn("border-b border-line/60 px-4 py-3 last:border-b-0", !n.read && "bg-accent")}>
                  <p className="text-sm leading-snug">{describe(n)}</p>
                  <time dateTime={n.createdAt} className="mt-1 block text-xs text-muted-foreground">
                    {formatRelative(n.createdAt, locale)}
                  </time>
                </li>
              ))
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
