import type { Metadata } from "next";
import Link from "next/link";
import { formatLKR, formatDuration } from "@/lib/formatters";
import type { SupportedLocale } from "@/lib/constants";
import { Button, Card, Badge } from "@/components/ui";
import { getPublicCatalog } from "@/server/catalog/service";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "si" ? "සේවාවන් සහ මිල ගණන් | රුකා බාබර්" : "Services & Pricing | RUKA BARBER",
    description:
      locale === "si"
        ? "රුකා බාබර් වෙතින් පිරිනමන සම්පූර්ණ පිරිමි කොණ්ඩ, රැවුල සහ සම්බාහන සේවා ලැයිස්තුව සහ මිල ගණන්."
        : "Complete men's haircut, beard grooming, head massage and treatment menu at RUKA BARBER Colombo.",
  };
}

export default async function ServicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: SupportedLocale };
  const isSi = locale === "si";

  const { categories, services } = await getPublicCatalog();

  // Group services under their respective active categories
  const categoriesWithServices = categories
    .map((category) => ({
      ...category,
      items: services.filter((s) => s.category_id === category.id && s.is_active),
    }))
    .filter((category) => category.items.length > 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      {/* Header */}
      <div className="mb-12 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">
          {isSi ? "සේවා මෙනුව" : "Service Menu"}
        </p>
        <h1 className="mt-2 font-heading text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
          {isSi ? "අපගේ සේවාවන් සහ පැකේජ" : "Distinctive Services & Transparent Pricing"}
        </h1>
        <p className="mt-3 max-w-xl mx-auto text-xs sm:text-sm text-[var(--text-muted)]">
          {isSi
            ? "සෑම සේවාවක්ම පළපුරුදු ශ්‍රී ලාංකේය බාබර් ශිල්පීන් විසින් ඉහළම ගුණාත්මකභාවයෙන් යුතුව සිදු කෙරේ."
            : "Every session includes detailed consultation, tailored hair and beard grooming, and hot towel finish."}
        </p>
      </div>

      {/* Services Categories */}
      <div className="space-y-12">
        {categoriesWithServices.map((cat) => (
          <div key={cat.id} className="space-y-4">
            <div className="border-b border-[var(--border)] pb-2 flex justify-between items-end">
              <div>
                <h2 className="font-heading text-xl font-semibold text-[var(--text-primary)]">
                  {isSi ? cat.name_si : cat.name_en}
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  {isSi ? cat.description_si : cat.description_en}
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {cat.items.map((service) => (
                <Card
                  key={service.id}
                  className="flex flex-col justify-between hover:border-[var(--accent)] transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                        {isSi ? service.name_si : service.name_en}
                      </h3>
                      {service.is_quote_required && (
                        <Badge variant="outline" className="text-[10px] py-0 px-1.5 border-[var(--accent)] text-[var(--accent)]">
                          {isSi ? "විමසීම මත" : "Quote Required"}
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {isSi ? service.description_si : service.description_en}
                    </p>
                    <p className="mt-2 text-[11px] font-mono text-[var(--text-muted)]">
                      ⏱ {formatDuration(service.duration_minutes, locale)}
                      {service.buffer_minutes > 0 && ` (+${service.buffer_minutes}m buffer)`}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3">
                    <div className="flex flex-col">
                      <span className="font-semibold text-sm text-[var(--accent)]">
                        {service.is_quote_required
                          ? isSi
                            ? `සිට ${formatLKR(service.price_lkr, locale)}`
                            : `From ${formatLKR(service.price_lkr, locale)}`
                          : formatLKR(service.price_lkr, locale)}
                      </span>
                    </div>
                    <Link href={`/${locale}/book?service=${service.id}`}>
                      <Button size="sm" variant="outline" className="text-xs py-1 h-7">
                        {isSi ? "වෙන්කරන්න" : "Book"}
                      </Button>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Pricing Policy Notice */}
      <div className="mt-10 rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4 text-center text-xs text-[var(--text-muted)]">
        {isSi
          ? "සටහන: දක්වා ඇති සියලුම මිල ගණන් සැලෝන් මාර්ගෝපදේශ මිල වේ. සේවාව ආරම්භ කිරීමට පෙර උපදෙස් ලබා දෙනු ලැබේ."
          : "Notice: Prices shown reflect current salon guidance. Personalized consultation is conducted prior to every session."}
      </div>

      {/* Booking CTA Footer */}
      <div className="mt-12 rounded-sm border border-[var(--border)] bg-[var(--surface-raised)] p-8 text-center">
        <h3 className="font-heading text-xl font-semibold text-[var(--text-primary)]">
          {isSi ? "අදම ඔබගේ වේලාව වෙන්කරවා ගන්න" : "Ready for your next cut?"}
        </h3>
        <p className="mt-2 text-xs text-[var(--text-muted)] max-w-md mx-auto">
          {isSi
            ? "පහසුවෙන්ම අන්තර්ජාලය ඔස්සේ ඔබ කැමති බාබර්වරයා සහ දිනය/වේලාව තෝරා ගන්න."
            : "Reserve your preferred barber and slot in under 2 minutes. No mandatory app download required."}
        </p>
        <div className="mt-6">
          <Link href={`/${locale}/book`}>
            <Button size="lg" variant="primary">
              {isSi ? "වෙන්කරවා ගැනීම අරඹන්න" : "Book an Appointment Now"}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
