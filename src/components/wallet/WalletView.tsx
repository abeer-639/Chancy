"use client";

import { m } from "framer-motion";
import { Banknote, ListChecks, Wallet } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useState } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { CountUp } from "@/components/motion/CountUp";
import { Reveal } from "@/components/motion/Reveal";
import { Button, buttonVariants } from "@/components/ui/button";
import { useMountedOnOpen } from "@/hooks/useMountedOnOpen";
import { MIN_WITHDRAWAL_USD } from "@/lib/constants";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "@/store/AppStoreProvider";
import { ConvertForm } from "./ConvertForm";
import { WalletHistory } from "./WalletHistory";
import { WithdrawDialog } from "./WithdrawDialog";

/** Seeker-only wallet: the money earned from Chancy tasks, converted to application points or withdrawn. */
export function WalletView() {
  const t = useTranslations("wallet");
  const user = useCurrentUser();
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const withdrawMounted = useMountedOnOpen(withdrawOpen);

  if (!user || user.role !== "seeker") return null;

  const wallet = user.wallet ?? { balance: 0, log: [] };
  const canWithdraw = wallet.balance >= MIN_WITHDRAWAL_USD;
  const ratio = Math.min(wallet.balance / MIN_WITHDRAWAL_USD, 1);

  return (
    <PageShell title={t("title")} description={t("description")}>
      <div className="space-y-6">
        <p className="soft-well flex items-start gap-3 rounded-2xl p-4 text-sm leading-relaxed text-muted-foreground">
          <Wallet className="mt-0.5 size-5 shrink-0 text-aurora" aria-hidden="true" />
          {t("demoNote")}
        </p>

        <div className="grid gap-4 lg:grid-cols-2">
          <Reveal className="h-full">
            <section aria-labelledby="wallet-balance" className="glass lift h-full space-y-5 rounded-3xl p-6">
              <div className="flex items-center gap-3">
                <span className="soft-well grid size-11 place-items-center rounded-2xl text-aurora">
                  <Wallet className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="wallet-balance" className="text-sm font-medium text-muted-foreground">
                    {t("balanceTitle")}
                  </h2>
                  <p className="text-4xl font-bold tracking-tight tabular-nums text-glow">
                    <bdi dir="ltr">
                      $<CountUp value={wallet.balance} />
                    </bdi>
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div
                  role="progressbar"
                  aria-label={t("progressLabel")}
                  aria-valuemin={0}
                  aria-valuemax={MIN_WITHDRAWAL_USD}
                  aria-valuenow={Math.min(wallet.balance, MIN_WITHDRAWAL_USD)}
                  className="soft-well h-2.5 overflow-hidden rounded-full"
                >
                  <m.div
                    className="h-full rounded-full bg-linear-to-r from-aurora to-nebula"
                    initial={{ width: 0 }}
                    animate={{ width: `${ratio * 100}%` }}
                    transition={{ type: "spring", stiffness: 120, damping: 20 }}
                  />
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {canWithdraw
                    ? t("withdrawReady")
                    : t("withdrawNeeds", {
                        missing: formatMoney(MIN_WITHDRAWAL_USD - wallet.balance),
                        min: formatMoney(MIN_WITHDRAWAL_USD),
                      })}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button onClick={() => setWithdrawOpen(true)} disabled={!canWithdraw}>
                  <Banknote aria-hidden="true" />
                  {t("withdrawCta")}
                </Button>
                <Link href="/tasks" className={cn(buttonVariants({ variant: "secondary" }))}>
                  <ListChecks aria-hidden="true" />
                  {t("goToTasks")}
                </Link>
              </div>
            </section>
          </Reveal>

          <Reveal delay={0.08} className="h-full">
            <section aria-label={t("convertTitle")} className="glass lift h-full rounded-3xl p-6">
              <ConvertForm userId={user.id} balance={wallet.balance} points={user.points?.balance ?? 0} />
            </section>
          </Reveal>
        </div>

        <Reveal delay={0.12}>
          <section aria-labelledby="wallet-history" className="space-y-3">
            <h2 id="wallet-history" className="text-lg font-semibold">
              {t("historyTitle")}
            </h2>
            <WalletHistory entries={wallet.log} />
          </section>
        </Reveal>
      </div>

      {withdrawMounted ? (
        <WithdrawDialog userId={user.id} balance={wallet.balance} open={withdrawOpen} onOpenChange={setWithdrawOpen} />
      ) : null}
    </PageShell>
  );
}
