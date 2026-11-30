import type { Metadata } from "next";
import { type SupportedLocale } from "@/lib/constants";
import { LoginForm } from "@/components/auth/login-form";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "si" ? "ඇතුල් වන්න | රුකා බාබර්" : "Sign In | RUKA BARBER",
    description: "Authorized staff and member access for RUKA BARBER platform.",
    robots: {
      index: false,
      follow: false,
      nocache: true,
    },
  };
}

export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: SupportedLocale };

  return (
    <div className="flex min-h-[calc(100vh-14rem)] items-center justify-center px-4 py-16">
      <LoginForm locale={locale} />
    </div>
  );
}
