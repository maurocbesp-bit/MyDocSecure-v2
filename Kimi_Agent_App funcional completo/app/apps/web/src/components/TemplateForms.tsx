"use client";

import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { useT } from "./I18nProvider";

export function NewTemplateButton() {
  const { t } = useT();
  const router = useRouter();

  return (
    <button type="button" className="btn-primary" onClick={() => router.push("/cases/new")}>
      <Plus className="h-4.5 w-4.5" aria-hidden />
      {t("templates.new")}
    </button>
  );
}
