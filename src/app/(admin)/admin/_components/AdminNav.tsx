"use client";

import { BarChart3, CalendarDays, Globe2, Menu, Plus, Rows3, Trophy, UserCog, Volleyball, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState } from "react";

import { useI18n } from "@/components/i18n/I18nProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/ui/cn";

export default function AdminNav() {
  const { messages } = useI18n();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const closeMenu = () => setIsOpen(false);

  const links = [
    { href: "/admin", label: messages.adminNav.dashboard, icon: BarChart3 },
    { href: "/admin/torneos", label: messages.common.tournaments, icon: Trophy },
    { href: "/admin/pistas", label: messages.adminNav.courts, icon: Volleyball },
    { href: "/admin/grupos", label: messages.adminNav.groups, icon: Rows3 },
    { href: "/admin/reservas", label: messages.adminNav.reservations, icon: CalendarDays },
    { href: "/admin/usuarios", label: messages.adminNav.users, icon: UserCog },
  ];

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="relative border-b border-[var(--line)] p-5">
        <div className="absolute inset-x-6 top-0 h-24 rounded-full bg-[radial-gradient(circle_at_center,rgba(199,255,63,0.22),transparent_72%)] blur-2xl" />
        <div className="relative">
          <Badge variant="neutral" className="w-fit">
            {messages.adminNav.workspace}
          </Badge>
          <Link href="/admin" className="mt-4 block text-2xl font-semibold tracking-tight" onClick={closeMenu}>
            {messages.common.admin}
          </Link>
          <p className="mt-2 max-w-xs text-sm leading-6 text-[var(--muted)]">{messages.adminNav.workspaceDescription}</p>
        </div>
      </div>

      <div className="flex-1 space-y-6 p-4">
        <nav className="space-y-2">
          {links.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className={cn(
                  "flex items-center gap-3 rounded-[20px] px-4 py-3 text-sm font-medium transition-all",
                  active
                    ? "bg-[var(--accent)] text-[var(--accent-ink)] shadow-[0_12px_24px_rgba(199,255,63,0.2)]"
                    : "text-[var(--muted)] hover:bg-[var(--surface-contrast)] hover:text-[var(--foreground)]",
                )}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="admin-soft-panel p-4">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
            {messages.adminNav.quickActions}
          </div>
          <div className="mt-3 space-y-2">
            <Link href="/admin/torneos/nuevo" className="block" onClick={closeMenu}>
              <Button className="w-full justify-start">
                <Plus className="h-4 w-4" />
                {messages.adminNav.newTournament}
              </Button>
            </Link>
          </div>
        </div>

        <div className="admin-subtle-panel bg-[linear-gradient(135deg,rgba(199,255,63,0.12),transparent_58%)] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
            <Globe2 className="h-4 w-4" />
            {messages.adminNav.focusTitle}
          </div>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{messages.adminNav.focusDescription}</p>
        </div>
      </div>

      <div className="border-t border-[var(--line)] p-4">
        <Button variant="outline" className="w-full" onClick={() => signOut({ callbackUrl: "/" })}>
          {messages.adminNav.signOut}
        </Button>
      </div>
    </div>
  );

  return (
    <>
      <div className="admin-panel sticky top-3 z-30 flex items-center justify-between gap-3 p-3 lg:hidden">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
            {messages.adminNav.workspace}
          </div>
          <div className="mt-1 text-lg font-semibold tracking-tight">{messages.common.admin}</div>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin/torneos/nuevo">
            <Button size="icon" variant="secondary" aria-label={messages.adminNav.newTournament}>
              <Plus className="h-4 w-4" />
            </Button>
          </Link>
          <Button
            size="icon"
            variant="outline"
            aria-label="Abrir navegación"
            onClick={() => setIsOpen(true)}
          >
            <Menu className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div
        className={cn(
          "fixed inset-0 z-40 bg-[rgba(10,16,28,0.52)] backdrop-blur-sm transition lg:hidden",
          isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={closeMenu}
      />
      <aside
        className={cn(
          "admin-panel fixed inset-y-3 left-3 z-50 flex w-[min(88vw,360px)] flex-col overflow-hidden transition-transform duration-200 lg:hidden",
          isOpen ? "translate-x-0" : "-translate-x-[110%]",
        )}
      >
        <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3">
          <div className="text-sm font-semibold tracking-tight">{messages.common.admin}</div>
          <Button size="icon" variant="ghost" onClick={closeMenu} aria-label="Cerrar navegación">
            <X className="h-4 w-4" />
          </Button>
        </div>
        {navContent}
      </aside>

      <aside className="admin-panel sticky top-4 hidden h-[calc(100vh-2rem)] overflow-hidden lg:flex">
        {navContent}
      </aside>
    </>
  );
}
