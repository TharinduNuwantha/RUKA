import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { type SupportedLocale } from "@/lib/constants";
import { getAuthenticatedUser } from "@/server/auth/guards";
import { AdminSidebar } from "@/components/admin/sidebar";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const user = await getAuthenticatedUser();

  // If user is not authenticated or is only a customer, redirect to staff login
  if (!user || user.role === "customer") {
    redirect(`/${locale}/login`);
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-[#191714]">
      <AdminSidebar
        locale={locale as SupportedLocale}
        userRole={user.role}
        displayName={user.displayName}
      />
      <main className="flex-1 overflow-y-auto p-4 sm:p-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
