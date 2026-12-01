"use client";

import { Camera } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { Avatar } from "@/components/shared/Avatar";
import { Button } from "@/components/ui/button";
import { getErrorCode } from "@/services";
import { useServices } from "@/store/AppStoreProvider";

interface AvatarPickerProps {
  name: string;
  value?: string;
  onChange: (url: string | undefined) => void;
}

export function AvatarPicker({ name, value, onChange }: AvatarPickerProps) {
  const t = useTranslations("profile");
  const tErrors = useTranslations("errors");
  const { storage } = useServices();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const pick = async (file: File) => {
    try {
      setError(null);
      onChange(await storage.imageToDataUrl(file, 256));
    } catch (err) {
      setError(tErrors(getErrorCode(err)));
    }
  };

  return (
    <div className="flex items-center gap-4">
      <Avatar name={name} src={value} size={72} />
      <div className="space-y-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          aria-label={t("photo")}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void pick(file);
          }}
        />
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => inputRef.current?.click()}>
            <Camera aria-hidden="true" />
            {value ? t("changePhoto") : t("addPhoto")}
          </Button>
          {value ? (
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange(undefined)}>
              {t("removePhoto")}
            </Button>
          ) : null}
        </div>
        {error ? (
          <p role="alert" className="text-xs text-ember">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
