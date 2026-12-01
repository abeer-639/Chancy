"use client";

import { m } from "framer-motion";
import {
  Briefcase,
  ClipboardList,
  FilePlus2,
  Heart,
  ListChecks,
  LogOut,
  Mail,
  PanelRightClose,
  Sprout,
  Wallet,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { PointsMeter } from "@/components/points/PointsMeter";
import { Avatar } from "@/components/shared/Avatar";
import { LocaleToggle } from "@/components/shared/LocaleToggle";
import { Logo } from "@/components/shared/Logo";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { getDisplayName } from "@/lib/user";
import { cn } from "@/lib/utils";
import { useCurrentUser, useServices } from "@/store/AppStoreProvider";
import type { Role } from "@/types";

interface NavItem {
  href: string;
  labelKey:
    | "jobs"
    | "applicationsSeeker"
    | "applicationsCompany"
    | "favorites"
    | "startups"
    | "tasks"
    | "wallet"
    | "newJob"
    | "myJobs"
    | "contact";
  icon: LucideIcon;
}

const NAV: Record<Role, NavItem[]> = {
  seeker: [
    { href: "/jobs", labelKey: "jobs", icon: Briefcase },
    { href: "/applications", labelKey: "applicationsSeeker", icon: ClipboardList },
    { href: "/favorites", labelKey: "favorites", icon: Heart },
    { href: "/startups", labelKey: "startups", icon: Sprout },
    { href: "/tasks", labelKey: "tasks", icon: ListChecks },
    { href: "/wallet", labelKey: "wallet", icon: Wallet },
    { href: "/contact", labelKey: "contact", icon: Mail },
  ],
  company: [
    { href: "/jobs", labelKey: "jobs", icon: Briefcase },
    { href: "/company/new-job", labelKey: "newJob", icon: FilePlus2 },
    { href: "/company/my-jobs", labelKey: "myJobs", icon: Briefcase },
    { href: "/applications", labelKey: "applicationsCompany", icon: ClipboardList },
    { href: "/favorites", labelKey: "favorites", icon: Heart },
    { href: "/startups", labelKey: "startups", icon: Sprout },
    { href: "/contact", labelKey: "contact", icon: Mail },
  ],
};

interface SidebarProps {
  /** Distinguishes the desktop and drawer copies so their active pills animate independently. */
  variant: "desktop" | "drawer";
  onNavigate?: () => void;
  /** Desktop only: hides the sidebar. */
  onCollapse?: () => void;
  /** Drawer only: closes the drawer. Sits in the top row next to the bell, so the two never overlap. */
  onClose?: () => void;
  closeRef?: React.Ref<HTMLButtonElement>;
}

const iconButton =
  "grid size-9 shrink-0 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:bg-secondary";

export function Sidebar({ variant, onNavigate, onCollapse, onClose, closeRef }: SidebarProps) {
  const t = useTranslations("nav");
  const isRtl = useLocale() === "ar";
  const tRoles = useTranslations("roles");
  const pathname = usePathname();
  const router = useRouter();
  const user = useCurrentUser();
  const services = useServices();

  if (!user) return null;

  const isActive = (href: string) =>
    href === "/jobs" ? pathname === "/jobs" || pathname.startsWith("/jobs/") : pathname.startsWith(href);
  const displayName = getDisplayName(user);
  const profileActive = pathname.startsWith("/profile");

  const onLogout = () => {
    services.auth.logout();
    onNavigate?.();
    router.replace("/");
  };

  return (
    <div className={cn("flex h-full flex-col gap-6", variant === "desktop" ? "px-5 pb-5 pt-2.5" : "p-5")}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {/* Desktop: this button sits exactly where the open button is in the top bar (same edge, same height), so it never jumps. */}
          {onCollapse ? (
            <button type="button" onClick={onCollapse} aria-label={t("collapseSidebar")} className={iconButton}>
              <PanelRightClose className="size-[18px] ltr:-scale-x-100" aria-hidden="true" />
            </button>
          ) : null}
          <Link href="/" onClick={onNavigate} className="rounded-lg">
            <Logo />
          </Link>
        </div>
        <div className="flex items-center gap-1">
          <NotificationBell />
          {onClose ? (
            <button ref={closeRef} type="button" onClick={onClose} aria-label={t("closeMenu")} className={iconButton}>
              <X className="size-5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      <PointsMeter />

      <nav aria-label={t("mainNavigation")}>
        <ul className="flex flex-col gap-1">
          {NAV[user.role].map((item, index) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <m.li
                key={item.href}
                initial={{ opacity: 0, x: isRtl ? 12 : -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, delay: 0.05 + index * 0.04, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {active ? (
                    <m.span
                      layoutId={`nav-active-${variant}`}
                      className="absolute inset-0 rounded-xl border border-aurora/25 bg-accent shadow-[0_0_22px_-8px_var(--aurora)]"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  ) : null}
                  <Icon className={cn("relative size-[18px]", active && "text-aurora")} aria-hidden="true" />
                  <span className="relative">{t(item.labelKey)}</span>
                </Link>
              </m.li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto flex flex-col gap-3">
        <div className="flex gap-2">
          <LocaleToggle className="flex-1 justify-center" />
          <ThemeToggle className="flex-1 justify-center" />
        </div>

        <div
          className={cn(
            "glass flex items-center gap-2 rounded-2xl p-2 transition-shadow",
            profileActive && "border-aurora/40 shadow-[0_0_26px_-8px_var(--aurora)]",
          )}
        >
          <Link
            href="/profile"
            onClick={onNavigate}
            aria-label={t("profile")}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-1"
          >
            <Avatar name={displayName} src={user.avatarUrl} size={42} />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{displayName}</span>
              <span className="block truncate text-xs text-muted-foreground">{tRoles(user.role)}</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={onLogout}
            aria-label={t("logout")}
            className="grid size-9 shrink-0 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-ember"
          >
            <LogOut className="size-4 rtl:-scale-x-100" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
