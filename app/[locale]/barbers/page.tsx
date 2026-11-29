import type { Metadata } from "next";
import Link from "next/link";
import { getPublicBarbers } from "@/server/staff/service";
import { getPublicCatalog } from "@/server/catalog/service";
import type { SupportedLocale } from "@/lib/constants";
import { Button, Card, Badge } from "@/components/ui";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "si" ? "අපගේ ප්‍රවීණ ශිල්පීන් | රුකා බාබර්" : "Master Barbers & Team | RUKA BARBER",
    description:
      locale === "si"
        ? "රුකා බාබර් හි සේවය කරන ප්‍රවීණ ශ්‍රී ලාංකේය බාබර් ශිල්පීන් හඳුනාගෙන ඔබ කැමති ශිල්පියා වෙන්කරවා ගන්න."
        : "Meet the skilled master barbers and grooming craftsmen at RUKA BARBER Colombo. Heritage techniques meets modern precision.",
  };
}

export default async function BarbersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: SupportedLocale };
  const isSi = locale === "si";

  const [barbers, catalog] = await Promise.all([
    getPublicBarbers(),
    getPublicCatalog(),
  ]);

  // Create quick lookup map for service names
  const serviceMap = new Map(
    catalog.services.map((s) => [s.id, isSi ? s.name_si : s.name_en])
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      {/* Editorial Header */}
      <div className="mb-12 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">
          {isSi ? "අපගේ කණ්ඩායම" : "Our Craftsmen"}
        </p>
        <h1 className="mt-2 font-heading text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
          {isSi ? "ප්‍රවීණ ශ්‍රී ලාංකේය බාබර් ශිල්පීන්" : "Master Barbers of Colombo"}
        </h1>
        <p className="mt-3 max-w-xl mx-auto text-xs sm:text-sm text-[var(--text-muted)]">
          {isSi
            ? "සාම්ප්‍රදායික ශ්‍රී ලාංකේය සත්කාරකත්වය සහ නවීන විලාසිතා තාක්ෂණය එකට මුසු කරමින් ඔබට විශිෂ්ට සේවාවක් සලසන අපගේ ප්‍රවීණ ශිල්පීන්."
            : "Rooted in authentic Sri Lankan hospitality, dedicated to meticulous scissor craftsmanship, skin fades, and rejuvenating Ceylon herbal scalp therapies."}
        </p>
      </div>

      {/* Barbers Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {barbers.map((barber) => (
          <Card
            key={barber.id}
            className="flex flex-col justify-between overflow-hidden border-[var(--border)] hover:border-[var(--accent)] transition-all"
          >
            <div>
              {/* Authentic Barber Portrait Avatar Placeholder */}
              <div className="relative aspect-4/3 w-full bg-[var(--surface-raised)] border-b border-[var(--border)] flex items-center justify-center overflow-hidden">
                <div className="text-center p-4">
                  <div className="mx-auto mb-2 flex h-16 w-16 items-center justify-center rounded-full border border-[var(--accent)]/40 bg-[var(--surface)] text-xl font-heading font-semibold text-[var(--accent)]">
                    {barber.nickname?.[0] || barber.fullName[0]}
                  </div>
                  <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    RUKA Resident Craftsman
                  </span>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <div>
                  <h2 className="font-heading text-lg font-semibold text-[var(--text-primary)]">
                    {barber.fullName}
                  </h2>
                  {barber.nickname && (
                    <p className="text-xs text-[var(--accent)] font-medium">
                      &ldquo;{barber.nickname}&rdquo;
                    </p>
                  )}
                </div>

                <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                  {isSi ? barber.bioSi || barber.bioEn : barber.bioEn || barber.bioSi}
                </p>

                {/* Specialties / Qualified Services */}
                {barber.serviceIds.length > 0 && (
                  <div className="pt-2">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                      {isSi ? "විශේෂඥ සේවා" : "Specialist Skills"}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {barber.serviceIds.slice(0, 4).map((sid) => {
                        const name = serviceMap.get(sid);
                        if (!name) return null;
                        return (
                          <Badge
                            key={sid}
                            variant="outline"
                            className="text-[10px] py-0 px-1.5 border-[var(--border)] text-[var(--text-muted)]"
                          >
                            {name}
                          </Badge>
                        );
                      })}
                      {barber.serviceIds.length > 4 && (
                        <span className="text-[10px] text-[var(--text-muted)] self-center">
                          +{barber.serviceIds.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-[var(--border)] bg-[var(--surface-raised)]/30">
              <Link href={`/${locale}/book?barber=${barber.id}`} className="block">
                <Button size="sm" variant="primary" className="w-full text-xs">
                  {isSi ? "වේලාවක් වෙන්කරන්න" : `Book with ${barber.nickname || barber.fullName}`}
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>

      {/* Appointment CTA */}
      <div className="mt-16 rounded-sm border border-[var(--border)] bg-[var(--surface-raised)] p-8 text-center">
        <h3 className="font-heading text-xl font-semibold text-[var(--text-primary)]">
          {isSi ? "ඔබ කැමති ශිල්පියා තෝරා ගන්න" : "Choose Your Preferred Barber"}
        </h3>
        <p className="mt-2 text-xs text-[var(--text-muted)] max-w-md mx-auto">
          {isSi
            ? "වෙන්කරවා ගැනීමේදී ඔබ කැමති ඕනෑම ශිල්පියෙකු හෝ පළමු ලබාගත හැකි ශිල්පියා තෝරාගත හැක."
            : "Select your regular craftsman or choose 'Any Available Barber' for faster booking."}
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
