import type { Metadata } from "next";
import type { SupportedLocale } from "@/lib/constants";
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
              RUKA BARBER Flagship
              <br />
              No. 42, Horton Place, Colombo 07
              <br />
              Western Province, Sri Lanka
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
                +94 11 234 5678
              </span>
            </div>
            <div>
              <span className="block text-xs uppercase tracking-wider text-[var(--text-muted)]">
                {isSi ? "වට්ස්ඇප් විමසීම්:" : "WhatsApp Concierge:"}
              </span>
              <span className="text-[var(--text-primary)] font-semibold text-base">
                +94 77 123 4567
              </span>
            </div>
            <div className="pt-2">
              <a
                href="https://wa.me/94771234567?text=Hello%20RUKA%20BARBER%2C%20I%20would%20like%20to%20inquire%20about%20an%20appointment."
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
        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2">
          {isSi ? "සැලෝන් මෙහෙයුම් වේලාවන්" : "Salon Operating Hours"}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-[var(--text-muted)]">
          <div>
            <span className="block font-medium text-[var(--text-primary)]">
              {isSi ? "අඟහරුවාදා - සිකුරාදා" : "Tuesday – Friday"}
            </span>
            <span>09:00 – 20:00</span>
          </div>
          <div>
            <span className="block font-medium text-[var(--text-primary)]">
              {isSi ? "සෙනසුරාදා" : "Saturday"}
            </span>
            <span>09:00 – 20:00</span>
          </div>
          <div>
            <span className="block font-medium text-[var(--text-primary)]">
              {isSi ? "ඉරිදා" : "Sunday"}
            </span>
            <span>09:00 – 20:00</span>
          </div>
          <div>
            <span className="block font-medium text-[var(--accent)]">
              {isSi ? "සඳුදා" : "Monday"}
            </span>
            <span className="text-[var(--accent)]">{isSi ? "වසා ඇත" : "Closed"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
