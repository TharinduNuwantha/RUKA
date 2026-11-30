"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { SupportedLocale } from "@/lib/constants";
import type { UserRole } from "@/types/database";
import { hasRequiredRole } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";

interface AdminSidebarProps {
  locale: SupportedLocale;
  userRole: UserRole;
  displayName: string;
}

interface NavItem {
  href: string;
  labelEn: string;
  labelSi: string;
  icon: string;
  requiredRole: "owner" | "admin" | "manager" | "staff";
}

const ADMIN_NAV_ITEMS: NavItem[] = [
  {
    href: "/admin",
    labelEn: "Dashboard",
    labelSi: "උපකරණ පුවරුව",
    icon: "📊",
    requiredRole: "staff",
  },
  {
    href: "/admin/calendar",
    labelEn: "Calendar & Schedule",
    labelSi: "කාලසටහන",
    icon: "📅",
    requiredRole: "staff",
  },
  {
    href: "/admin/queue",
    labelEn: "Walk-in Queue",
    labelSi: "පෝලිම් පාලනය",
    icon: "👥",
    requiredRole: "staff",
  },
  {
    href: "/admin/services",
    labelEn: "Services & Pricing",
    labelSi: "සේවා සහ මිල",
    icon: "✂️",
    requiredRole: "manager",
  },
  {
    href: "/admin/staff",
    labelEn: "Staff Management",
    labelSi: "කාර්ය මණ්ඩලය",
    icon: "💈",
    requiredRole: "manager",
  },
  {
    href: "/admin/memberships",
    labelEn: "Memberships & Plans",
    labelSi: "සාමාජිකත්ව",
    icon: "💳",
    requiredRole: "manager",
  },
  {
    href: "/admin/customers",
    labelEn: "Customer Profiles",
    labelSi: "පාරිභෝගිකයින්",
    icon: "👤",
    requiredRole: "staff",
  },
  {
    href: "/admin/pos",
    labelEn: "POS & Register",
    labelSi: "මුදල් ලේඛනය (POS)",
    icon: "🧾",
    requiredRole: "staff",
  },
  {
    href: "/admin/payments",
    labelEn: "Payments & Reconciliation",
    labelSi: "ගෙවීම් සහ සමථකරණය",
    icon: "💰",
    requiredRole: "manager",
  },
  {
    href: "/admin/notifications",
    labelEn: "Notification Outbox",
    labelSi: "දැනුම්දීම් පාලනය",
    icon: "✉️",
    requiredRole: "manager",
  },
  {
    href: "/admin/cms",
    labelEn: "CMS, Gallery & Reviews",
    labelSi: "අන්තර්ගතය සහ ගැලරිය",
    icon: "🖼️",
    requiredRole: "manager",
  },
  {
    href: "/admin/reports",
    labelEn: "Reports & Analytics",
    labelSi: "වාර්තා",
    icon: "📈",
    requiredRole: "manager",
  },
  {
    href: "/admin/settings",
    labelEn: "Owner Settings",
    labelSi: "සැකසුම්",
    icon: "⚙️",
    requiredRole: "admin",
  },
];

export function AdminSidebar({ locale, userRole, displayName }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const visibleNavItems = ADMIN_NAV_ITEMS.filter((item) =>
    hasRequiredRole(userRole, item.requiredRole)
  );

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push(`/${locale}/login`);
      router.refresh();
    } catch {
      router.push(`/${locale}/login`);
    }
  };

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="flex h-14 w-full items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-4 md:hidden">
        <div className="flex items-center gap-2">
          <span className="font-heading text-sm font-bold text-[var(--accent)]">RUKA</span>
          <span className="text-xs text-[var(--text-muted)]">Operations</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-xs border border-[var(--border)] p-1.5 text-[var(--text-muted)]"
          aria-label="Toggle admin sidebar"
        >
          {mobileOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Sidebar Container */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-[var(--border)] bg-[#171512] transition-transform md:static md:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center gap-3 border-b border-[var(--border)] px-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-xs bg-[var(--surface-raised)] border border-[var(--border)] font-heading text-base font-bold text-[var(--accent)]">
            R
          </div>
          <div>
            <h1 className="font-heading text-sm font-semibold tracking-wide text-[var(--text-primary)]">
              RUKA BARBER
            </h1>
            <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              Operations Panel
            </p>
          </div>
        </div>

        {/* User Card */}
        <div className="border-b border-[var(--border)] bg-[var(--surface)] px-6 py-3">
          <p className="truncate text-xs font-semibold text-[var(--text-primary)]">{displayName}</p>
          <div className="mt-0.5 flex items-center gap-2">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
            <span className="text-[10px] uppercase tracking-wider text-[var(--accent)] font-medium">
              {userRole}
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Admin Navigation">
          {visibleNavItems.map((item) => {
            const localizedHref = `/${locale}${item.href}`;
            const isActive = pathname === localizedHref;
            return (
              <Link
                key={item.href}
                href={localizedHref}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xs px-3 py-2 text-xs font-medium tracking-wide transition-colors",
                  isActive
                    ? "bg-[var(--surface-raised)] font-semibold text-[var(--accent)] border-l-2 border-[var(--accent)]"
                    : "text-[var(--text-muted)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)]"
                )}
              >
                <span>{item.icon}</span>
                <span>{locale === "si" ? item.labelSi : item.labelEn}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="border-t border-[var(--border)] p-3 space-y-2">
          <Link
            href={`/${locale}`}
            target="_blank"
            className="flex w-full items-center justify-center gap-2 rounded-xs border border-[var(--border)] py-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            ↗ {locale === "si" ? "ප්‍රසිද්ධ වෙබ් අඩවිය" : "Public Website"}
          </Link>
          <button
            onClick={handleSignOut}
            className="flex w-full items-center justify-center gap-2 rounded-xs bg-[var(--surface-raised)] py-1.5 text-xs text-rose-400 hover:bg-rose-950/40 transition-colors cursor-pointer"
          >
            ← {locale === "si" ? "ඉවත් වන්න" : "Sign Out"}
          </button>
        </div>
      </aside>
    </>
  );
}
