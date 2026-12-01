import type { Metadata } from "next";
import type { SupportedLocale } from "@/lib/constants";
import { SALON_SEO_CONFIG } from "@/lib/seo/config";
import { getBusinessHours } from "@/server/staff/service";
import { formatBusinessHoursSummary, buildSalonWhatsAppUrl } from "@/lib/business-hours";
import { Card, CardHeader, CardTitle, CardDescription, Button } from "@/components/ui";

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

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="text-center mb-12">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">
          {isSi ? "සම්බන්ධතා තොරතුරු" : "Location & Contact"}
        </p>
        <h1 className="mt-2 font-heading text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
          {isSi ? "අපව සොයා ගන්න" : "Visit Our Colombo Salon"}
        </h1>
        <p className="mt-3 text-xs sm:text-sm text-[var(--text-muted)]">
          {isSi
            ? "වෙන්කිරීම්, විමසීම් සහ සහය සඳහා අපගේ කණ්ඩායම අමතන්න."
            : "Conveniently situated in central Colombo with reserved parking and walk-in facilities."}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{isSi ? "ලිපිනය සහ සලකුණු" : "Address & Location"}</CardTitle>
            <CardDescription>{isSi ? "ප්‍රධාන ශාඛාව" : "Primary Flagship Salon"}</CardDescription>
          </CardHeader>
          <div className="space-y-3 text-xs sm:text-sm text-[var(--text-muted)]">
            <p className="text-[var(--text-primary)] font-medium">
              {SALON_SEO_CONFIG.name} Flagship
              <br />
              {SALON_SEO_CONFIG.location.streetAddress}, {SALON_SEO_CONFIG.location.addressLocality}
              <br />
              {SALON_SEO_CONFIG.location.addressRegion}, Sri Lanka
            </p>
            <p className="text-xs">
              {isSi
                ? "වාහන නැවැත්වීමේ පහසුකම් සැලෝන් පරිශ්‍රයේ ඇත."
                : "Customer parking available directly in front of the salon."}
            </p>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{isSi ? "දුරකථන සහ වට්ස්ඇප්" : "Direct Lines"}</CardTitle>
            <CardDescription>
              {isSi ? "ක්ෂණික සන්නිවේදනය" : "Voice calls & WhatsApp inquiry"}
            </CardDescription>
          </CardHeader>
          <div className="space-y-3 text-xs sm:text-sm text-[var(--text-muted)]">
            <div>
              <span className="block text-xs uppercase tracking-wider text-[var(--text-muted)]">
                {isSi ? "දුරකථන ඇමතුම්:" : "Telephone Reception:"}
              </span>
              <span className="text-[var(--text-primary)] font-semibold text-base">
                {SALON_SEO_CONFIG.contact.telephone}
              </span>
            </div>
            <div>
              <span className="block text-xs uppercase tracking-wider text-[var(--text-muted)]">
                {isSi ? "වට්ස්ඇප් විමසීම්:" : "WhatsApp Concierge:"}
              </span>
              <span className="text-[var(--text-primary)] font-semibold text-base">
                {SALON_SEO_CONFIG.contact.whatsapp}
              </span>
            </div>
            <div className="pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button size="sm" variant="outline" className="w-full">
                  {isSi ? "වට්ස්ඇප් මගින් කතා කරන්න" : "Open WhatsApp Chat"}
                </Button>
              </a>
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-8 rounded-sm border border-[var(--border)] bg-[var(--surface)] p-6">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
          {isSi ? "සැලෝන් මෙහෙයුම් වේලාවන්" : "Salon Operating Hours"}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[var(--text-muted)]">
          {formattedHours.map((group) => (
            <div key={group.label} className="flex justify-between sm:block border-b sm:border-b-0 border-[var(--border)] pb-2 sm:pb-0">
              <span
                className={`block font-medium ${
                  group.isClosed ? "text-[var(--accent)]" : "text-[var(--text-primary)]"
                }`}
              >
                {group.label}
              </span>
              <span className={group.isClosed ? "text-[var(--accent)]" : ""}>{group.timeText}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
