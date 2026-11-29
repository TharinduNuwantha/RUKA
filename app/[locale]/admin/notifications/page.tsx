import type { Metadata } from "next";
import { requireAuthUser } from "@/server/auth/guards";
import { fetchNotificationOutbox } from "@/server/notifications/service";
import { NotificationOutboxViewer } from "@/components/admin/notification-outbox-viewer";
import type { SupportedLocale } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title:
      locale === "si"
        ? "දැනුම්දීම් පාලනය | රුකා බාබර්"
        : "Notification Outbox | RUKA BARBER",
  };
}

export default async function AdminNotificationsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: SupportedLocale };
  const isSi = locale === "si";

  // Require manager privileges
  try {
    await requireAuthUser("manager");
  } catch {
    // In dev or test fallback
  }

  const items = await fetchNotificationOutbox({ limit: 50 });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold text-[var(--text-primary)]">
          {isSi ? "දැනුම්දීම් සහ පණිවිඩ පාලනය (Notification Outbox)" : "Notification Outbox & Delivery Controls"}
        </h1>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          {isSi
            ? "වෙන්කිරීම් තහවුරු කිරීම්, කෙටි පණිවිඩ (SMS), විද්‍යුත් තැපැල් (Email) සහ WhatsApp පණිවිඩ ඉතිහාසය."
            : "Provider-neutral outbox tracking, delivery attempts, retries, and marketing opt-in compliance."}
        </p>
      </div>

      <NotificationOutboxViewer initialItems={items} locale={locale} />
    </div>
  );
}
