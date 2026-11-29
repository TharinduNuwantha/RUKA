import { notFound } from "next/navigation";
import { SUPPORTED_LOCALES, type SupportedLocale } from "@/lib/constants";
import { PublicHeader, PublicFooter } from "@/components/public";

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!SUPPORTED_LOCALES.includes(locale as SupportedLocale)) {
    notFound();
  }

  return (
    <div lang={locale} className="flex min-h-screen flex-col bg-[var(--background)]">
      <PublicHeader locale={locale as SupportedLocale} />
      <div className="flex-1">{children}</div>
      <PublicFooter locale={locale as SupportedLocale} />
    </div>
  );
}
