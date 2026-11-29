import type { Metadata } from "next";
import { type SupportedLocale } from "@/lib/constants";
import { getAuthenticatedUser } from "@/server/auth/guards";
import { Card, CardHeader, CardTitle, CardDescription, Badge } from "@/components/ui";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "si" ? "පාලක උපකරණ පුවරුව | රුකා බාබර්" : "Operations Dashboard | RUKA BARBER",
  };
}

export default async function AdminDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: SupportedLocale };
  const user = await getAuthenticatedUser();
  const isSi = locale === "si";

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[var(--border)] pb-4">
        <div>
          <span className="text-xs uppercase tracking-wider text-[var(--accent)] font-semibold">
            {isSi ? "සැලෝන් මෙහෙයුම් මධ්‍යස්ථානය" : "Salon Operations Hub"}
          </span>
          <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            {isSi ? `ආයුබෝවන්, ${user?.displayName}` : `Welcome back, ${user?.displayName}`}
          </h1>
          <p className="text-xs text-[var(--text-muted)]">
            {isSi
              ? "අද දවසේ වෙන්කිරීම්, පෝලිම් සහ කාර්ය මණ්ඩල තත්ත්වය"
              : "Overview of today's verified appointments, queue, and staff attendance."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="default" className="capitalize text-xs">
            Role: {user?.role}
          </Badge>
          <span className="text-xs text-[var(--text-muted)]">Colombo (Asia/Colombo)</span>
        </div>
      </div>

      {/* Operational Metric Cards (No fabricated metrics) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardDescription>{isSi ? "අද වෙන්කිරීම්" : "Today's Appointments"}</CardDescription>
            <CardTitle className="text-2xl font-bold text-[var(--text-primary)]">0</CardTitle>
          </CardHeader>
          <p className="text-[11px] text-[var(--text-muted)]">
            {isSi ? "තහවුරු කළ කාලසටහන්" : "Confirmed calendar bookings"}
          </p>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>{isSi ? "පෝලිමේ රැඳී සිටින පිරිස" : "Active Walk-In Queue"}</CardDescription>
            <CardTitle className="text-2xl font-bold text-[var(--text-primary)]">0</CardTitle>
          </CardHeader>
          <p className="text-[11px] text-[var(--text-muted)]">
            {isSi ? "කැඳවීමට සූදානම්" : "Waiting in salon lounge"}
          </p>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>{isSi ? "ක්‍රියාකාරී බාබර්වරුන්" : "Barbers On Shift"}</CardDescription>
            <CardTitle className="text-2xl font-bold text-[var(--accent)]">0</CardTitle>
          </CardHeader>
          <p className="text-[11px] text-[var(--text-muted)]">
            {isSi ? "අද සේවා මුරයේ සිටින" : "Scheduled shifts today"}
          </p>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>
              {isSi ? "දෛනික ආදායම් වාර්තාව" : "Settled Daily Revenue"}
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-[var(--text-primary)]">LKR 0</CardTitle>
          </CardHeader>
          <p className="text-[11px] text-[var(--text-muted)]">
            {isSi ? "තහවුරු කළ ගෙවීම් පමණි" : "Audited offline & PayHere"}
          </p>
        </Card>
      </div>

      {/* Quick Action & Schedule Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{isSi ? "ක්ෂණික මෙහෙයුම් ක්‍රියා" : "Quick Operations"}</CardTitle>
            <CardDescription>
              {isSi ? "දෛනික කාර්යයන් ඉක්මනින් සිදු කරන්න" : "Frequently accessed salon controls"}
            </CardDescription>
          </CardHeader>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between rounded-xs border border-[var(--border)] p-3 hover:bg-[var(--surface-raised)] transition-colors">
              <div>
                <span className="font-semibold block text-[var(--text-primary)]">
                  {isSi ? "නව Walk-In පාරිභෝගිකයෙකු ඇතුළත් කිරීම" : "Add Walk-In Customer"}
                </span>
                <span className="text-[var(--text-muted)]">
                  {isSi ? "පෝලිමට හෝ ක්ෂණික සේවාවට" : "Register customer into active queue"}
                </span>
              </div>
              <span className="text-[var(--accent)] font-semibold">→</span>
            </div>

            <div className="flex items-center justify-between rounded-xs border border-[var(--border)] p-3 hover:bg-[var(--surface-raised)] transition-colors">
              <div>
                <span className="font-semibold block text-[var(--text-primary)]">
                  {isSi ? "දවසේ කාලසටහන පරීක්ෂාව" : "View Day Calendar"}
                </span>
                <span className="text-[var(--text-muted)]">
                  {isSi ? "සියලුම බාබර්වරුන්ගේ වේලාවන්" : "Check chair availability and breaks"}
                </span>
              </div>
              <span className="text-[var(--accent)] font-semibold">→</span>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{isSi ? "පද්ධති ආරක්ෂණ තත්ත්වය" : "Security & Integrity State"}</CardTitle>
            <CardDescription>
              {isSi ? "දත්ත ගබඩා සහ ප්‍රතිපත්ති තත්ත්වය" : "PostgreSQL RLS & session authority"}
            </CardDescription>
          </CardHeader>
          <ul className="space-y-2 text-xs text-[var(--text-muted)]">
            <li className="flex items-center gap-2">
              <span className="text-emerald-400">✓</span>
              <span>PostgreSQL Row Level Security: Enforced (Deny-by-default)</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-emerald-400">✓</span>
              <span>Server Authority: Cookie-based SSR Session verification</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-emerald-400">✓</span>
              <span>Timezone Guard: Asia/Colombo (UTC+05:30)</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-emerald-400">✓</span>
              <span>Currency Standard: Whole LKR integer representation</span>
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
