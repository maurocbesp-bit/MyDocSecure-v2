"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { markNotificationsReadAction } from "@/server/actions/notifications";
import { useT } from "./I18nProvider";
import { LanguageSelector } from "./LanguageSelector";

export interface TopbarNotification {
  id: string;
  title: string;
  body: string;
  caseId: string | null;
  read: boolean;
  createdAt: string;
}

export function Topbar({ notifications }: { notifications: TopbarNotification[] }) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const unread = notifications.filter((n) => !n.read).length;

  const markAll = () => {
    startTransition(async () => {
      await markNotificationsReadAction();
    });
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-100 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
      <div className="lg:hidden">
        <span className="text-base font-semibold tracking-tight text-slate-900">
          {t("app.name")}
        </span>
      </div>
      <div className="max-lg:hidden" />
      <div className="flex items-center gap-2">
        <LanguageSelector compact />
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={t("nav.notifications")}
            className="relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-mdl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          >
            <Bell className="h-5 w-5" aria-hidden />
            {unread > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary-600 px-1 text-[11px] font-semibold text-white">
                {unread}
              </span>
            )}
          </button>
          {open && (
            <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-mdl border border-slate-100 bg-white shadow-lift">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <p className="text-sm font-semibold text-slate-800">{t("nav.notifications")}</p>
                {unread > 0 && (
                  <button
                    type="button"
                    onClick={markAll}
                    disabled={pending}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary-600 hover:underline"
                  >
                    <CheckCheck className="h-3.5 w-3.5" aria-hidden />
                    {t("notifications.markRead")}
                  </button>
                )}
              </div>
              <ul className="max-h-80 overflow-y-auto">
                {notifications.length === 0 && (
                  <li className="px-4 py-6 text-center text-sm text-slate-400">
                    {t("notifications.empty")}
                  </li>
                )}
                {notifications.map((n) => (
                  <li key={n.id} className={`border-b border-slate-50 px-4 py-3 ${n.read ? "opacity-60" : ""}`}>
                    {n.caseId ? (
                      <Link href={`/cases/${n.caseId}`} onClick={() => setOpen(false)} className="block">
                        <p className="text-sm font-medium text-slate-800">{n.title}</p>
                        {n.body && <p className="mt-0.5 truncate text-xs text-slate-400">{n.body}</p>}
                      </Link>
                    ) : (
                      <>
                        <p className="text-sm font-medium text-slate-800">{n.title}</p>
                        {n.body && <p className="mt-0.5 truncate text-xs text-slate-400">{n.body}</p>}
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
