"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderOpen,
  Users,
  FileStack,
  UserCog,
  Files,
  ScrollText,
  Settings,
  ShieldCheck,
  LogOut,
  Building2,
} from "lucide-react";
import type { SessionUser } from "@mydocsecure/shared";
import { can } from "@/lib/permissions";
import { logoutAction } from "@/server/actions/auth";
import { useT } from "./I18nProvider";

interface NavItem {
  href: string;
  key: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: Parameters<typeof can>[1];
}

const items: NavItem[] = [
  { href: "/dashboard", key: "nav.dashboard", icon: LayoutDashboard },
  { href: "/cases", key: "nav.cases", icon: FolderOpen, permission: "cases:read" },
  { href: "/clients", key: "nav.clients", icon: Users, permission: "clients:manage" },
  { href: "/templates", key: "nav.templates", icon: FileStack, permission: "templates:manage" },
  { href: "/team", key: "nav.team", icon: UserCog, permission: "users:manage" },
  { href: "/documents", key: "nav.documents", icon: Files, permission: "documents:download" },
  { href: "/audit", key: "nav.audit", icon: ScrollText, permission: "audit:read" },
  { href: "/trust-center", key: "nav.trustCenter", icon: ShieldCheck },
  { href: "/settings", key: "nav.settings", icon: Settings, permission: "settings:manage" },
];

export function Sidebar({ user }: { user: SessionUser }) {
  const pathname = usePathname();
  const { t } = useT();

  const visible = user.isSuperAdmin
    ? [{ href: "/dashboard", key: "nav.dashboard", icon: Building2 }]
    : items.filter((i) => !i.permission || can(user, i.permission));

  return (
    <aside className="flex w-64 flex-col border-r border-slate-100 bg-white max-lg:hidden">
      <div className="flex items-center gap-2.5 px-6 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600">
          <ShieldCheck className="h-5 w-5 text-white" aria-hidden />
        </div>
        <span className="text-lg font-semibold tracking-tight text-slate-900">
          {t("app.name")}
        </span>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-2" aria-label="Principal">
        {visible.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-[44px] items-center gap-3 rounded-mdl px-3 text-sm font-medium transition-colors ${
                active
                  ? "bg-primary-50 text-primary-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <item.icon className="h-4.5 w-4.5 shrink-0" aria-hidden />
              {t(item.key)}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-slate-100 p-3">
        <div className="mb-2 px-3">
          <p className="truncate text-sm font-medium text-slate-800">{user.name}</p>
          <p className="truncate text-xs text-slate-400">{user.email}</p>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex min-h-[44px] w-full items-center gap-3 rounded-mdl px-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <LogOut className="h-4.5 w-4.5" aria-hidden />
            {t("nav.logout")}
          </button>
        </form>
      </div>
    </aside>
  );
}

export function MobileNav({ user }: { user: SessionUser }) {
  const pathname = usePathname();
  const { t } = useT();

  const visible = user.isSuperAdmin
    ? [{ href: "/dashboard", key: "nav.dashboard", icon: Building2 }]
    : items.filter((i) => !i.permission || can(user, i.permission));

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 flex gap-1 overflow-x-auto border-t border-slate-100 bg-white px-2 py-2 lg:hidden"
      aria-label="Principal"
    >
      {visible.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            aria-label={t(item.key)}
            className={`flex min-h-[44px] min-w-[52px] flex-col items-center justify-center gap-1 rounded-mdl px-2 text-[10px] font-medium ${
              active ? "bg-primary-50 text-primary-700" : "text-slate-500"
            }`}
          >
            <item.icon className="h-5 w-5" aria-hidden />
            <span className="max-w-[64px] truncate">{t(item.key)}</span>
          </Link>
        );
      })}
      <form action={logoutAction}>
        <button
          type="submit"
          aria-label={t("nav.logout")}
          className="flex min-h-[44px] min-w-[52px] flex-col items-center justify-center gap-1 rounded-mdl px-2 text-[10px] font-medium text-slate-500"
        >
          <LogOut className="h-5 w-5" aria-hidden />
          {t("nav.logout")}
        </button>
      </form>
    </nav>
  );
}
