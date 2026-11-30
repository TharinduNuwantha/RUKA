import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { SUPPORTED_LOCALES, type SupportedLocale } from "@/lib/constants";
import { formatLKR, formatDuration } from "@/lib/formatters";
import { BASELINE_SERVICES, BASELINE_CATEGORIES } from "@/server/catalog/service";
import { SALON_SEO_CONFIG } from "@/lib/seo/config";
import { generateServiceSchema, generateBreadcrumbSchema } from "@/lib/seo/schema";
import { Button, Card, Badge } from "@/components/ui";

export function generateStaticParams() {
  const params: { locale: string; slug: string }[] = [];
  for (const locale of SUPPORTED_LOCALES) {
    for (const service of BASELINE_SERVICES) {
      params.push({ locale, slug: service.code });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const isSi = locale === "si";
  const service = BASELINE_SERVICES.find((s) => s.code === slug);

  if (!service) {
    return { title: "Service Not Found | RUKA BARBER" };
  }

  const title = isSi
    ? `${service.name_si} කොළඹ | රුකා බාබර්`
    : `${service.name_en} in Colombo | RUKA BARBER`;
  const description = (isSi ? service.description_si : service.description_en) || undefined;
  const baseUrl = SALON_SEO_CONFIG.baseUrl;

  return {
    title,
    description,
    alternates: {
      canonical: `${baseUrl}/${locale}/services/${slug}`,
      languages: {
        en: `${baseUrl}/en/services/${slug}`,
        si: `${baseUrl}/si/services/${slug}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `${baseUrl}/${locale}/services/${slug}`,
      type: "article",
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = (await params) as { locale: SupportedLocale; slug: string };
  const isSi = locale === "si";

  const service = BASELINE_SERVICES.find((s) => s.code === slug);
  if (!service) {
    notFound();
  }

  const category = BASELINE_CATEGORIES.find((c) => c.id === service.category_id);
  const baseUrl = SALON_SEO_CONFIG.baseUrl;

  const breadcrumbs = [
    { name: isSi ? "මුල් පිටුව" : "Home", url: `${baseUrl}/${locale}` },
    { name: isSi ? "සේවාවන්" : "Services", url: `${baseUrl}/${locale}/services` },
    {
      name: isSi ? service.name_si : service.name_en,
      url: `${baseUrl}/${locale}/services/${service.code}`,
    },
  ];

  const serviceJsonLd = generateServiceSchema(service, locale);
  const breadcrumbJsonLd = generateBreadcrumbSchema(breadcrumbs);

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[var(--text-muted)]">
        <ol className="flex items-center space-x-2">
          {breadcrumbs.map((crumb, idx) => (
            <li key={crumb.url} className="flex items-center space-x-2">
              {idx > 0 && <span>/</span>}
              {idx === breadcrumbs.length - 1 ? (
                <span className="text-[var(--text-primary)] font-medium">{crumb.name}</span>
              ) : (
                <Link href={crumb.url} className="hover:text-[var(--accent)] transition-colors">
                  {crumb.name}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>

      {/* Main Service Card */}
      <Card className="p-8 border-[var(--border)] bg-[var(--surface)]">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-[var(--border)] pb-6">
          <div>
            {category && (
              <span className="text-xs uppercase tracking-widest text-[var(--accent)] font-semibold">
                {isSi ? category.name_si : category.name_en}
              </span>
            )}
            <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
              {isSi ? service.name_si : service.name_en}
            </h1>
          </div>
          <div className="flex sm:flex-col items-baseline sm:items-end gap-2">
            <span className="font-heading text-2xl font-bold text-[var(--accent)]">
              {service.is_quote_required
                ? isSi
                  ? `සිට ${formatLKR(service.price_lkr, locale)}`
                  : `From ${formatLKR(service.price_lkr, locale)}`
                : formatLKR(service.price_lkr, locale)}
            </span>
            {service.is_quote_required && (
              <Badge variant="outline" className="border-[var(--accent)] text-[var(--accent)] text-xs">
                {isSi ? "උපදෙස් මත මිල" : "Consultation Quote"}
              </Badge>
            )}
          </div>
        </div>

        {/* Editorial Service Description */}
        <div className="py-6 space-y-4 text-sm text-[var(--text-muted)] leading-relaxed">
          <p className="text-base text-[var(--text-primary)]">
            {isSi ? service.description_si : service.description_en}
          </p>

          <p>
            {isSi
              ? "කොළඹ හෝර්ටන් පෙදෙසේ පිහිටි රුකා බාබර් ප්‍රමුඛ ශාඛාවේදී පළපුරුදු ප්‍රවීණ බාබර්වරුන් විසින් ඉහළම සැලකිල්ලෙන් යුතුව මෙම සේවාව සපයනු ලැබේ. සම්ප්‍රදායික උණුසුම් තුවා සත්කාරය සහ උසස් තත්ත්වයේ ස්වභාවික සත්කාරක ද්‍රව්‍ය සෑම සේවාවකටම ඇතුළත් වේ."
              : "Conducted at our flagship lounge on Horton Place, Colombo 07 by seasoned master barbers. Every appointment features personalized facial assessment, premium hot towel wrap, and fine Sri Lankan herbal oils or styling tonics."}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-[var(--border)] text-xs">
            <div>
              <span className="block text-[var(--text-muted)]">{isSi ? "කාල සීමාව" : "Duration"}</span>
              <span className="font-medium text-[var(--text-primary)]">
                {formatDuration(service.duration_minutes, locale)}
              </span>
            </div>
            <div>
              <span className="block text-[var(--text-muted)]">{isSi ? "සූදානම් වීමේ කාලය" : "Buffer Time"}</span>
              <span className="font-medium text-[var(--text-primary)]">
                {service.buffer_minutes} {isSi ? "මිනිත්තු" : "minutes"}
              </span>
            </div>
            <div>
              <span className="block text-[var(--text-muted)]">{isSi ? "ස්ථානය" : "Location"}</span>
              <span className="font-medium text-[var(--text-primary)]">Colombo 07 Flagship</span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-6 border-t border-[var(--border)] flex flex-col sm:flex-row gap-4 justify-between items-center">
          <Link href={`/${locale}/services`} className="text-xs text-[var(--accent)] hover:underline">
            {isSi ? "← සියලු සේවාවන් නැවත බලන්න" : "← Back to Service Menu"}
          </Link>
          <Link href={`/${locale}/book?service=${service.id}`}>
            <Button size="lg" variant="primary">
              {isSi ? "මෙම සේවාව වෙන්කරන්න" : "Book This Service Online"}
            </Button>
          </Link>
        </div>
      </Card>
    </article>
  );
}
