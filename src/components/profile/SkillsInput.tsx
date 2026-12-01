"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { MAX_SKILLS } from "@/lib/validators/profile";

interface SkillsInputProps {
  id: string;
  value: string[];
  onChange: (skills: string[]) => void;
}

/** Chips input: Enter or comma adds a skill, the x button removes one. */
export function SkillsInput({ id, value, onChange }: SkillsInputProps) {
  const t = useTranslations("profile");
  const [draft, setDraft] = useState("");

  const add = () => {
    const skill = draft.trim().replace(/,+$/, "").slice(0, 30);
    setDraft("");
    if (!skill || value.length >= MAX_SKILLS || value.some((s) => s.toLowerCase() === skill.toLowerCase())) return;
    onChange([...value, skill]);
  };

  return (
    <div className="space-y-3">
      <Input
        id={id}
        value={draft}
        disabled={value.length >= MAX_SKILLS}
        placeholder={t("skillsPlaceholder")}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={add}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === ",") {
            event.preventDefault();
            add();
          }
        }}
      />
      {value.length ? (
        <ul className="flex flex-wrap gap-2" aria-label={t("skills")}>
          {value.map((skill) => (
            <li key={skill} className="inline-flex items-center gap-1.5 rounded-full bg-aurora/12 py-1 ps-3 pe-1.5 text-sm text-aurora">
              {skill}
              <button
                type="button"
                onClick={() => onChange(value.filter((s) => s !== skill))}
                aria-label={`${t("removeSkill")}: ${skill}`}
                className="grid size-5 place-items-center rounded-full transition-colors hover:bg-aurora/20"
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
