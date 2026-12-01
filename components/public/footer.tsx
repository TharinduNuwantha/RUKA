import Link from "next/link";
import { Phone, MessageCircle, MapPin } from "lucide-react";
import { type SupportedLocale } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n/dictionary";
import { SALON_SEO_CONFIG } from "@/lib/seo/config";
import {
  formatBusinessHoursSummary,
  buildSalonWhatsAppUrl,
  type BusinessHourLike,
} from "@/lib/business-hours";
import { OrnamentDivider } from "@/components/ui/ornament-divider";
import { cn } from "@/lib/utils";

interface PublicFooterProps {
  locale: SupportedLocale;
  businessHours?: BusinessHourLike[];
}

export function PublicFooter({ locale, businessHours = [] }: PublicFooterProps) {
  const isSi = locale === "si";
  const { t } = getDictionary(locale);
  const hoursGroups = formatBusinessHoursSummary(businessHours, locale, { compact: true });
  const whatsappUrl = buildSalonWhatsAppUrl(
    SALON_SEO_CONFIG.contact.whatsapp,
    "Hello RUKA BARBER, I would like to inquire about services."
  );
  const telHref = `tel:${SALON_SEO_CONFIG.contact.telephone.replace(/\s+/g, "")}`;

  return (
    <footer className="w-full bg-[#090706] pt-10 pb-24 md:pb-10 relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <OrnamentDivider variant="moonstone" className="mb-10" />

        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--teak)]">
                <span className="font-heading text-lg font-bold gold-gradient-text">R</span>
              </div>
              <div>
                <h3 className="font-heading text-lg font-semibold text-[var(--ivory)]">
                  {t("common", "brandName")}
                </h3>
                <p className="text-[11px] text-[var(--gold)]">{t("common", "location")}</p>
              </div>
            </div>
            <p className="text-xs text-[var(--sand)] leading-relaxed">
              {t("common", "tagline")}
            </p>
            <div className="flex items-start gap-2 text-xs text-[var(--gold-soft)]">
              <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-[var(--gold)]" />
              <span>
                {SALON_SEO_CONFIG.location.streetAddress}, {SALON_SEO_CONFIG.location.addressLocality}
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="space-y-3">
            <h4
              className={cn(
                "text-xs font-semibold text-[var(--ivory)]",
                !isSi && "uppercase tracking-[0.18em]"
              )}
            >
              {isSi ? "ප්‍රධාන සබැඳි" : "Navigation"}
            </h4>
            <ul className="space-y-2 text-xs text-[var(--sand)]">
              {[
                { href: `/${locale}/services`, label: t("nav", "services") },
                { href: `/${locale}/barbers`, label: t("nav", "barbers") },
                { href: `/${locale}/memberships`, label: t("nav", "memberships") },
                { href: `/${locale}/gallery`, label: t("nav", "gallery") },
                { href: `/${locale}/about`, label: t("nav", "about") },
                { href: `/${locale}/book/lookup`, label: isSi ? "වෙන්කිරීමක් පරීක්ෂා කරන්න" : "Manage Existing Booking" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center min-h-[32px] transition-colors hover:text-[var(--gold-soft)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Operating Hours */}
          <div className="space-y-3">
            <h4
              className={cn(
                "text-xs font-semibold text-[var(--ivory)]",
                !isSi && "uppercase tracking-[0.18em]"
              )}
            >
              {isSi ? "වේලාවන්" : "Opening Hours"}
            </h4>
            <ul className="space-y-2 text-xs text-[var(--sand)]">
              {hoursGroups.map((group) => (
                <li
                  key={group.label}
                  className={cn(
                    "flex justify-between gap-4 border-b border-[var(--border)]/50 pb-1.5",
                    group.isClosed && "text-[var(--gold)]"
                  )}
                >
                  <span>{group.label}</span>
                  <span className="font-medium tabular-nums">{group.timeText}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* One-tap Call & WhatsApp */}
          <div className="space-y-3">
            <h4
              className={cn(
                "text-xs font-semibold text-[var(--ivory)]",
                !isSi && "uppercase tracking-[0.18em]"
              )}
            >
              {isSi ? "සම්බන්ධ වන්න" : "Contact & Location"}
            </h4>
            <div className="space-y-2.5">
              <a
                href={telHref}
                className="flex items-center gap-2.5 min-h-[44px] rounded-md border border-[var(--border)] bg-[var(--teak)]/70 px-3 py-2 text-xs text-[var(--ivory)] transition-colors hover:border-[var(--gold)]"
              >
                <Phone className="h-4 w-4 text-[var(--gold)] shrink-0" />
                <span>{SALON_SEO_CONFIG.contact.telephone}</span>
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 min-h-[44px] rounded-md border border-[var(--border-strong)] bg-[rgba(47,74,58,0.28)] px-3 py-2 text-xs text-[var(--ivory)] transition-colors hover:border-[var(--gold)]"
              >
                <MessageCircle className="h-4 w-4 text-[var(--gold-soft)] shrink-0" />
                <span>
                  {isSi ? "වට්ස්ඇප් මගින් විමසන්න" : "WhatsApp"} •{" "}
                  {SALON_SEO_CONFIG.contact.whatsapp}
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-10 border-t border-[var(--border)] pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[var(--sand)] gap-4">
          <p>{t("footer", "rights")}</p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link href={`/${locale}/privacy`} className="hover:text-[var(--gold-soft)] transition-colors">
              {t("footer", "privacy")}
            </Link>
            <Link href={`/${locale}/terms`} className="hover:text-[var(--gold-soft)] transition-colors">
              {t("footer", "terms")}
            </Link>
            <Link href={`/${locale}/cancellation`} className="hover:text-[var(--gold-soft)] transition-colors">
              {t("footer", "cancellation")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
