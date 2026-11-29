import type { Metadata } from "next";
import type { SupportedLocale } from "@/lib/constants";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title:
      locale === "si"
        ? "සේවා සහ අවලංගු කිරීමේ කොන්දේසි | රුකා බාබර්"
        : "Booking & Cancellation Terms | RUKA BARBER",
    description:
      "Appointment booking, cancellation window, and walk-in policy at RUKA BARBER Colombo.",
  };
}

export default async function CancellationTermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: SupportedLocale };
  const isSi = locale === "si";

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="mb-8 border-b border-[var(--border)] pb-4">
        <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
          {isSi ? "වෙන්කිරීම් සහ අවලංගු කිරීමේ ප්‍රතිපත්තිය" : "Booking & Cancellation Policy"}
        </h1>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          {isSi
            ? "සාධාරණ සහ විනිවිදභාවයෙන් යුතු ප්‍රතිපත්ති"
            : "Clear policies to protect both customer and barber schedules"}
        </p>
      </div>

      <div className="space-y-6 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            {isSi ? "1. පැමිණීමේ වේලාව සහ ප්‍රමාද වීම්" : "1. Punctuality & Grace Period"}
          </h2>
          <p>
            {isSi
              ? "කරුණාකර ඔබ වෙන්කරගත් වේලාවට මිනිත්තු 5-10 කට පෙර පැමිණෙන්න. මිනිත්තු 15 කට වඩා ප්‍රමාද වුවහොත්, ඊළඟ පාරිභෝගිකයාගේ වේලාව සුරැකීම සඳහා ඔබගේ වෙන්කිරීම වෙනස් කිරීමට සිදුවිය හැක."
              : "Please arrive 5–10 minutes prior to your reserved slot. We extend a 15-minute grace period. Beyond 15 minutes, we may need to reschedule your appointment or offer a walk-in queue position to protect subsequent appointments."}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            {isSi ? "2. අවලංගු කිරීම සහ වේලාව වෙනස් කිරීම" : "2. Cancellations & Rescheduling"}
          </h2>
          <p>
            {isSi
              ? "ඔබගේ වෙන්කිරීම අවලංගු කිරීමට හෝ වෙනස් කිරීමට අවශ්‍ය නම්, කරුණාකර අවම වශයෙන් පැය 2 කට පෙර අපව දැනුවත් කරන්න. සාමාජිකත්ව ක්‍රෙඩිට් මගින් වෙන්කළ වේලාවන් නියමිත කාලයට පෙර අවලංගු කළහොත් එම ක්‍රෙඩිට් නැවත ඔබගේ ගිණුමට බැර වේ."
              : "Appointments can be rescheduled or cancelled at least 2 hours prior to the scheduled start time. For membership credit bookings, timely cancellation automatically releases the reserved credit back to your active ledger."}
          </p>
        </section>
      </div>
    </div>
  );
}
