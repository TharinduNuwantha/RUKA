import type { Metadata } from "next";
import { MapPin, Phone, MessageCircle, ExternalLink, Clock } from "lucide-react";
import type { SupportedLocale } from "@/lib/constants";
import { SALON_SEO_CONFIG } from "@/lib/seo/config";
import { getBusinessHours } from "@/server/staff/service";
import { formatBusinessHoursSummary, buildSalonWhatsAppUrl } from "@/lib/business-hours";
import {
  EditorialImage,
  GoldShineButton,
  OrnamentDivider,
  Reveal,
  SectionHeading,
  TiltCard,
} from "@/components/ui";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "si" ? "සම්බන්ධ වන්න සහ ස්ථානය | රුකා බාබර්" : "Contact & Location | RUKA BARBER",
    description:
      locale === "si"
        ? "රුකා බාබර් කොළඹ සැලෝන් ලිපිනය, දුරකථන අංක, වට්ස්ඇප් සහ මෙහෙයුම් වේලාවන්."
        : "Address, phone, WhatsApp, and operating hours for RUKA BARBER Colombo.",
  };
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: SupportedLocale };
  const isSi = locale === "si";
  const businessHours = await getBusinessHours();
  const formattedHours = formatBusinessHoursSummary(businessHours, locale);

  const whatsappUrl = buildSalonWhatsAppUrl(
    SALON_SEO_CONFIG.contact.whatsapp,
    "Hello RUKA BARBER, I would like to inquire about an appointment."
  );
  const telHref = `tel:${SALON_SEO_CONFIG.contact.telephone.replace(/\s+/g, "")}`;
  const mapsQuery = encodeURIComponent(
    `${SALON_SEO_CONFIG.name}, ${SALON_SEO_CONFIG.location.streetAddress}, ${SALON_SEO_CONFIG.location.addressLocality}, Sri Lanka`
  );
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16 sm:px-6">
      <Reveal>
        <SectionHeading
          locale={locale}
          eyebrow={isSi ? "සම්බන්ධතා තොරතුරු" : "Location & Contact"}
          title={isSi ? "අපව සොයා ගන්න" : "Visit Our Colombo Salon"}
          description={
            isSi
              ? "වෙන්කිරීම්, විමසීම් සහ සහය සඳහා අපගේ කණ්ඩායම අමතන්න."
              : "Conveniently situated in central Colombo with reserved parking and walk-in facilities."
          }
          withDivider
        />
      </Reveal>

      <div className="mt-12 grid gap-7 md:grid-cols-2">
        {/* Address & Artistic Location Card */}
        <Reveal>
          <TiltCard className="h-full overflow-hidden flex flex-col justify-between">
            <div className="relative h-48 border-b border-[var(--border)] overflow-hidden">
              <EditorialImage
                manifestId="hero-interior-main"
                alt={`${SALON_SEO_CONFIG.name} ${SALON_SEO_CONFIG.location.streetAddress}`}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="opacity-65"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#1A130E] via-[#1A130E]/35 to-transparent"
              />
              <div className="absolute bottom-4 left-5 flex items-center gap-2 text-[var(--gold-soft)]">
                <MapPin className="h-5 w-5" />
                <span className="font-heading text-lg font-semibold">
                  {SALON_SEO_CONFIG.location.addressLocality}
                </span>
              </div>
            </div>

            <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <h2 className="font-heading text-xl font-semibold text-[var(--ivory)]">
                  {isSi ? "ලිපිනය සහ සලකුණු" : "Address & Location"}
                </h2>
                <p className="text-xs text-[var(--gold)]">
                  {isSi ? "ප්‍රධාන ශාඛාව" : "Primary Flagship Salon"}
                </p>
                <p className="text-sm text-[var(--ivory)] font-medium leading-relaxed pt-1">
                  {SALON_SEO_CONFIG.name} Flagship
                  <br />
                  {SALON_SEO_CONFIG.location.streetAddress}, {SALON_SEO_CONFIG.location.addressLocality}
                  <br />
                  {SALON_SEO_CONFIG.location.addressRegion}, Sri Lanka
                </p>
                <p className="text-xs text-[var(--sand)] pt-1">
                  {isSi
                    ? "වාහන නැවැත්වීමේ පහසුකම් සැලෝන් පරිශ්‍රයේ ඇත."
                    : "Customer parking available directly in front of the salon."}
                </p>
              </div>

              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block pt-2"
              >
                <GoldShineButton size="md" variant="outline" className="w-full text-xs">
                  <ExternalLink className="h-4 w-4" />
                  <span>Google Maps</span>
                </GoldShineButton>
              </a>
            </div>
          </TiltCard>
        </Reveal>

        {/* Direct Lines (Phone + WhatsApp) */}
        <Reveal delay={0.08}>
          <TiltCard className="h-full p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-2">
              <h2 className="font-heading text-xl sm:text-2xl font-semibold text-[var(--ivory)]">
                {isSi ? "දුරකථන සහ වට්ස්ඇප්" : "Direct Lines"}
              </h2>
              <p className="text-xs text-[var(--sand)]">
                {isSi ? "ක්ෂණික සන්නිවේදනය" : "Voice calls & WhatsApp inquiry"}
              </p>
            </div>

            <div className="space-y-4">
              <a
                href={telHref}
                className="flex items-center justify-between min-h-[64px] rounded-xl border border-[var(--border)] bg-[rgba(14,11,9,0.55)] p-4 transition-colors hover:border-[var(--gold)]"
              >
                <div className="space-y-0.5">
                  <span className="block text-[11px] uppercase tracking-wider text-[var(--sand)]">
                    {isSi ? "දුරකථන ඇමතුම්:" : "Telephone Reception:"}
                  </span>
                  <span className="text-[var(--ivory)] font-semibold text-base">
                    {SALON_SEO_CONFIG.contact.telephone}
                  </span>
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--teak)] text-[var(--gold)]">
                  <Phone className="h-5 w-5" />
                </span>
              </a>

              <div className="rounded-xl border border-[var(--border)] bg-[rgba(14,11,9,0.55)] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="block text-[11px] uppercase tracking-wider text-[var(--sand)]">
                      {isSi ? "වට්ස්ඇප් විමසීම්:" : "WhatsApp Concierge:"}
                    </span>
                    <span className="text-[var(--ivory)] font-semibold text-base">
                      {SALON_SEO_CONFIG.contact.whatsapp}
                    </span>
                  </div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[rgba(47,74,58,0.4)] text-[var(--gold-soft)]">
                    <MessageCircle className="h-5 w-5" />
                  </span>
                </div>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <GoldShineButton size="md" className="w-full text-xs">
                    {isSi ? "වට්ස්ඇප් මගින් කතා කරන්න" : "Open WhatsApp Chat"}
                  </GoldShineButton>
                </a>
              </div>
            </div>
          </TiltCard>
        </Reveal>
      </div>

      <OrnamentDivider variant="moonstone" className="my-12" />

      {/* Salon Operating Hours */}
      <Reveal>
        <div className="glass-luxe rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-2.5 mb-5">
            <Clock className="h-5 w-5 text-[var(--gold)]" />
            <h3 className="font-heading text-xl font-semibold text-[var(--ivory)]">
              {isSi ? "සැලෝන් මෙහෙයුම් වේලාවන්" : "Salon Operating Hours"}
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
            {formattedHours.map((group) => (
              <div
                key={group.label}
                className={`flex items-center justify-between rounded-lg border px-4 py-3.5 ${
                  group.isClosed
                    ? "border-[var(--cinnamon)]/45 bg-[rgba(140,74,47,0.12)] text-[var(--gold-soft)]"
                    : "border-[var(--border)] bg-[rgba(14,11,9,0.5)] text-[var(--ivory)]"
                }`}
              >
                <span className="font-medium">{group.label}</span>
                <span className="tabular-nums text-[var(--sand)]">{group.timeText}</span>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </div>
  );
}
