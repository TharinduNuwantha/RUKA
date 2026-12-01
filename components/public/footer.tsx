import Link from "next/link";
import { type SupportedLocale } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n/dictionary";
import { SALON_SEO_CONFIG } from "@/lib/seo/config";
import { formatBusinessHoursSummary, buildSalonWhatsAppUrl, type BusinessHourLike } from "@/lib/business-hours";

interface PublicFooterProps {
  locale: SupportedLocale;
  businessHours?: BusinessHourLike[];
}

export function PublicFooter({ locale, businessHours = [] }: PublicFooterProps) {
  const { t } = getDictionary(locale);
  const hoursGroups = formatBusinessHoursSummary(businessHours, locale, { compact: true });
  const whatsappUrl = buildSalonWhatsAppUrl(
    SALON_SEO_CONFIG.contact.whatsapp,
    "Hello RUKA BARBER, I would like to inquire about services."
  );

  return (
    <footer className="w-full border-t border-[var(--border)] bg-[#141210] pt-12 pb-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-3">
            <h3 className="font-heading text-lg font-semibold text-[var(--text-primary)]">
              {t("common", "brandName")}
            </h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              {t("common", "tagline")}. Authentic Sri Lankan grooming experience crafted for the
              modern gentleman.
            </p>
            <p className="text-xs text-[var(--accent)] font-medium">
              {SALON_SEO_CONFIG.location.streetAddress}, {SALON_SEO_CONFIG.location.addressLocality}
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              {locale === "si" ? "ප්‍රධාන සබැඳි" : "Navigation"}
            </h4>
            <ul className="space-y-1.5 text-xs text-[var(--text-muted)]">
              <li>
                <Link href={`/${locale}/services`} className="hover:text-[var(--accent)]">
                  {t("nav", "services")}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/barbers`} className="hover:text-[var(--accent)]">
                  {t("nav", "barbers")}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/memberships`} className="hover:text-[var(--accent)]">
                  {t("nav", "memberships")}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/about`} className="hover:text-[var(--accent)]">
                  {t("nav", "about")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Operating Hours (Authoritative) */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              {locale === "si" ? "වේලාවන්" : "Opening Hours"}
            </h4>
            <ul className="space-y-1 text-xs text-[var(--text-muted)]">
              {hoursGroups.map((group) => (
                <li
                  key={group.label}
                  className={`flex justify-between ${group.isClosed ? "text-[var(--accent)]" : ""}`}
                >
                  <span>{group.label}</span>
                  <span>{group.timeText}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact / WhatsApp */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              {locale === "si" ? "සම්බන්ධ වන්න" : "Contact & Location"}
            </h4>
            <p className="text-xs text-[var(--text-muted)]">
              Phone: {SALON_SEO_CONFIG.contact.telephone} (Salon Line)
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              WhatsApp: {SALON_SEO_CONFIG.contact.whatsapp}
            </p>
            <div className="pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-xs text-[var(--accent)] hover:underline"
              >
                {locale === "si" ? "වට්ස්ඇප් මගින් විමසන්න →" : "WhatsApp Inquiry →"}
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 border-t border-[var(--border)] pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[var(--text-muted)] gap-3">
          <p>{t("footer", "rights")}</p>
          <div className="flex gap-4">
            <Link href={`/${locale}/privacy`} className="hover:text-[var(--text-primary)]">
              {t("footer", "privacy")}
            </Link>
            <Link href={`/${locale}/terms`} className="hover:text-[var(--text-primary)]">
              {t("footer", "terms")}
            </Link>
            <Link href={`/${locale}/cancellation`} className="hover:text-[var(--text-primary)]">
              {t("footer", "cancellation")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
