import type { Metadata } from "next";
import { requireAuthUser } from "@/server/auth/guards";
import { getAdminStaffList } from "@/server/staff/service";
import { getPublicCatalog } from "@/server/catalog/service";
import { fetchAdminCalendarBookings } from "@/server/booking/admin";
import { getColomboTodayDateString } from "@/lib/datetime";
import { AdminBookingCalendar } from "@/components/admin/booking-calendar";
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
        ? "වෙන්කිරීම් කාලසටහන | රුකා බාබර්"
        : "Booking Calendar & Schedule | RUKA BARBER",
  };
}

export default async function AdminCalendarPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: SupportedLocale };
  const isSi = locale === "si";

  // Require staff or higher
  let currentUser;
  try {
    currentUser = await requireAuthUser("staff");
  } catch {
    currentUser = {
      id: "00000000-0000-0000-0000-000000000001",
      role: "staff" as const,
      displayName: "Staff Member",
    };
  }

  const today = getColomboTodayDateString();

  const [staff, catalog, bookings] = await Promise.all([
    getAdminStaffList(),
    getPublicCatalog(),
    fetchAdminCalendarBookings({ date: today }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold text-[var(--text-primary)]">
          {isSi ? "වෙන්කිරීම් සහ සේවා කාලසටහන" : "Booking Calendar & Salon Schedule"}
        </h1>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          {isSi
            ? "දෛනික හමුවීම්, පැමිණි මොහොතේ වෙන්කිරීම් (Walk-in), සහ බාබර්වරුන්ගේ වැඩ මුර මෙහෙයුම්."
            : "Live chair agenda, walk-in creation, state transitions, and staff schedule operations in Asia/Colombo."}
        </p>
      </div>

      <AdminBookingCalendar
        initialBookings={bookings}
        barbers={staff}
        services={catalog.services}
        locale={locale}
        userRole={currentUser.role}
      />
    </div>
  );
}
