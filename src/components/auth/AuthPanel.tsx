"use client";

import { m } from "framer-motion";
import { Building2, LogIn, UserPlus, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CompanySignupForm } from "./CompanySignupForm";
import { LoginForm } from "./LoginForm";
import { SeekerSignupForm } from "./SeekerSignupForm";

type Mode = "login" | "signup";
type AccountType = "seeker" | "company";

const enter = { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.25 } };

export function AuthPanel({ initialMode = "login" }: { initialMode?: Mode }) {
  const t = useTranslations("auth");
  const [mode, setMode] = useState<Mode>(initialMode);
  const [accountType, setAccountType] = useState<AccountType>("seeker");

  return (
    <div className="space-y-7">
      <Tabs value={mode} onValueChange={(value) => setMode(value as Mode)}>
        <TabsList aria-label={t("modeLabel")}>
          <TabsTrigger value="login">
            <LogIn className="rtl:-scale-x-100" aria-hidden="true" />
            {t("modeLogin")}
          </TabsTrigger>
          <TabsTrigger value="signup">
            <UserPlus aria-hidden="true" />
            {t("modeSignup")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="login">
          <m.div {...enter}>
            <LoginForm />
          </m.div>
        </TabsContent>

        <TabsContent value="signup">
          <m.div {...enter} className="space-y-5">
            <Tabs value={accountType} onValueChange={(value) => setAccountType(value as AccountType)}>
              <TabsList aria-label={t("accountTypeLabel")}>
                <TabsTrigger value="seeker">
                  <UserRound aria-hidden="true" />
                  {t("roleSeeker")}
                </TabsTrigger>
                <TabsTrigger value="company">
                  <Building2 aria-hidden="true" />
                  {t("roleCompany")}
                </TabsTrigger>
              </TabsList>
              <TabsContent value="seeker">
                <SeekerSignupForm />
              </TabsContent>
              <TabsContent value="company">
                <CompanySignupForm />
              </TabsContent>
            </Tabs>
          </m.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
