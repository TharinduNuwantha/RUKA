import Link from "next/link";
import { type SupportedLocale } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n/dictionary";

interface PublicFooterProps {
  locale: SupportedLocale;
}

export function PublicFooter({ locale }: PublicFooterProps) {
  const { t } = getDictionary(locale);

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
            <p className="text-xs text-[var(--accent)] font-medium">Colombo 07, Sri Lanka</p>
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

          {/* Operating Hours Placeholder */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              {locale === "si" ? "වේලාවන්" : "Opening Hours"}
            </h4>
            <ul className="space-y-1 text-xs text-[var(--text-muted)]">
              <li className="flex justify-between">
                <span>{locale === "si" ? "අඟහරුවාදා - සිකුරාදා" : "Tue – Fri"}</span>
                <span>09:00 – 20:00</span>
              </li>
              <li className="flex justify-between">
                <span>{locale === "si" ? "සෙනසුරාදා - ඉරිදා" : "Sat – Sun"}</span>
                <span>09:00 – 20:00</span>
              </li>
              <li className="flex justify-between text-[var(--accent)]">
                <span>{locale === "si" ? "සඳුදා" : "Monday"}</span>
                <span>{locale === "si" ? "වසා ඇත" : "Closed"}</span>
              </li>
            </ul>
          </div>

          {/* Contact / WhatsApp */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              {locale === "si" ? "සම්බන්ධ වන්න" : "Contact & Location"}
            </h4>
            <p className="text-xs text-[var(--text-muted)]">Phone: +94 11 234 5678 (Salon Line)</p>
            <p className="text-xs text-[var(--text-muted)]">WhatsApp: +94 77 123 4567</p>
            <div className="pt-2">
              <a
                href="https://wa.me/94771234567?text=Hello%20RUKA%20BARBER%2C%20I%20would%20like%20to%20inquire%20about%20services."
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
