"use client";

import { AnimatePresence, m } from "framer-motion";
import { Menu, PanelRightOpen } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/shared/Logo";
import { TaskRewardSync } from "@/components/wallet/TaskRewardSync";
import { ROLE_COOKIE } from "@/lib/constants";
import { deleteCookie } from "@/lib/cookies";
import { setSidebarOpen, useSidebarOpen } from "@/lib/sidebar";
import { cn } from "@/lib/utils";
import { useCurrentUser, useHydrated } from "@/store/AppStoreProvider";
import { Footer } from "./Footer";
import { Sidebar } from "./Sidebar";

function Splash() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <Logo size="lg" />
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations("nav");
  const tCommon = useTranslations("common");
  const isRtl = useLocale() === "ar";
  const router = useRouter();
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const sidebarOpen = useSidebarOpen();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  // A role cookie without a session (logout, or localStorage was cleared) must be removed first,
  // otherwise proxy.ts would bounce / and /login back to /jobs and create a redirect loop.
  useEffect(() => {
    if (!hydrated || user) return;
    deleteCookie(ROLE_COOKIE);
    router.replace("/");
  }, [hydrated, user, router]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  if (!hydrated || !user) return <Splash />;

  return (
    <div className="min-h-dvh">
      <a
        href="#main-content"
        className="bg-popover sr-only z-[60] rounded-lg px-4 py-2 focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        {tCommon("skipToContent")}
      </a>

      <TaskRewardSync />

      <aside
        id="desktop-sidebar"
        className={cn(
          "glass fixed inset-y-0 start-0 z-30 hidden w-72 border-y-0 border-s-0",
          sidebarOpen ? "lg:block" : "lg:hidden",
        )}
      >
        <Sidebar variant="desktop" onCollapse={() => setSidebarOpen(false)} />
      </aside>

      <div className={cn("flex min-h-dvh flex-col", sidebarOpen && "lg:ps-72")}>
        {/* Top bar: always on small screens, and on large screens only while the sidebar is hidden. */}
        <header
          className={cn(
            "glass sticky top-0 z-20 flex h-14 items-center justify-between border-x-0 border-t-0 px-4",
            sidebarOpen && "lg:hidden",
          )}
        >
          <div className="flex items-center gap-2">
            {/* Same place as the sidebar's close button: 20px from the start edge, centered in the 56px bar. */}
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label={t("expandSidebar")}
              aria-expanded={sidebarOpen}
              aria-controls="desktop-sidebar"
              className="text-muted-foreground hover:bg-muted hover:text-foreground active:bg-secondary ms-1 hidden size-9 shrink-0 place-items-center rounded-xl transition-colors lg:grid"
            >
              <PanelRightOpen className="size-[18px] ltr:-scale-x-100" aria-hidden="true" />
            </button>
            <Logo />
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={t("openMenu")}
            aria-expanded={drawerOpen}
            className="grid size-10 place-items-center rounded-xl transition-colors hover:bg-muted lg:hidden"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </header>

        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </div>

      <AnimatePresence>
        {drawerOpen ? (
          <>
            <m.div
              key="overlay"
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
            />
            <m.aside
              key="drawer"
              role="dialog"
              aria-modal="true"
              aria-label={t("mainNavigation")}
              className="bg-popover fixed inset-y-0 start-0 z-50 w-[min(20rem,85vw)] overflow-y-auto border-e border-line lg:hidden"
              initial={{ x: isRtl ? "100%" : "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: isRtl ? "100%" : "-100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 34 }}
            >
              <Sidebar
                variant="drawer"
                onNavigate={() => setDrawerOpen(false)}
                onClose={() => setDrawerOpen(false)}
                closeRef={closeRef}
              />
            </m.aside>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
