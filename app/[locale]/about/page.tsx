import type { Metadata } from "next";
import Link from "next/link";
import type { SupportedLocale } from "@/lib/constants";
import { Button, Card, CardHeader, CardTitle, CardDescription } from "@/components/ui";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "si" ? "අප ගැන | රුකා බාබර් කොළඹ" : "About RUKA BARBER | Heritage & Craft",
    description:
      locale === "si"
        ? "රුකා බාබර් සන්නාමයේ ඉතිහාසය, දැක්ම සහ සාම්ප්‍රදායික ශ්‍රී ලාංකේය බාබර් ශිල්පය පිළිබඳ තොරතුරු."
        : "The story, heritage, and values behind RUKA BARBER — Sri Lankan craft and timeless grooming culture.",
  };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: SupportedLocale };
  const isSi = locale === "si";

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      {/* Editorial Header */}
      <div className="text-center mb-12">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">
          {isSi ? "අපේ කතාව" : "Our Heritage"}
        </p>
        <h1 className="mt-2 font-heading text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
          {isSi
            ? "ශ්‍රී ලාංකේය බාබර් සම්ප්‍රදායේ නූතන කලාව"
            : "Crafted by Tradition, Refined by Precision"}
        </h1>
      </div>

      {/* Editorial Narrative */}
      <div className="space-y-6 text-sm text-[var(--text-muted)] leading-relaxed">
        <p>
          {isSi
            ? "රුකා බාබර් යනු හුදෙක් කොණ්ඩය කැපීමේ ස්ථානයකට එහා ගිය, සාම්ප්‍රදායික ශ්‍රී ලාංකේය ආගන්තුක සත්කාරය සහ නූතන පිරිමි මෝස්තර එකට එක්වන සුවිශේෂී පරිශ්‍රයකි."
            : "RUKA BARBER was founded on the belief that men’s grooming in Sri Lanka deserves an elevated, authentic home. We unite the island's timeless barber craft — teak mirrors, warm hospitality, precision scissor work, and soothing herbal scalp oils — with modern operational speed and contemporary style."}
        </p>

        <p>
          {isSi
            ? "අපගේ සෑම බාබර්වරයෙක්ම වසර ගණනාවක පළපුරුද්දක් සහිත, පාරිභෝගිකයාගේ සුවපහසුව සහ නිරවද්‍ය කැපුම් කලාව පිළිබඳ මනා අවබෝධයක් ඇති වෘත්තිකයන්ය."
            : "Every haircut is treated as an intentional craft. From classic taper fades and skin fades to sculpted beards and therapeutic head massages, our team respects your individual preference and time."}
        </p>
      </div>

      {/* Pillars / Values */}
      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        <Card className="text-center">
          <CardHeader>
            <CardTitle>{isSi ? "නිරවද්‍යතාවය" : "Precision"}</CardTitle>
            <CardDescription>
              {isSi ? "නූතන විලාසිතා සහ කතුරු කලාව" : "Scissor mastery & clean skin fades"}
            </CardDescription>
          </CardHeader>
          <p className="text-xs text-[var(--text-muted)]">
            {isSi
              ? "සෑම කොණ්ඩ කැපීමක්ම ඔබගේ මුහුණේ හැඩයට ගැළපෙන පරිදි සිදු කෙරේ."
              : "Every cut is customized to your unique head structure and style preference."}
          </p>
        </Card>

        <Card className="text-center">
          <CardHeader>
            <CardTitle>{isSi ? "ආගන්තුක සත්කාරය" : "Authenticity"}</CardTitle>
            <CardDescription>
              {isSi ? "උණුසුම් ශ්‍රී ලාංකේය පිළිගැනීම" : "Warm Sri Lankan atmosphere"}
            </CardDescription>
          </CardHeader>
          <p className="text-xs text-[var(--text-muted)]">
            {isSi
              ? "සුවපහසු සහ නිදහස් වටපිටාවක උණුසුම් තුවා සත්කාර සමග සේවාව ලබා ගන්න."
              : "Enjoy complimentary Ceylon tea, hot towels, and genuine hospitality."}
          </p>
        </Card>

        <Card className="text-center">
          <CardHeader>
            <CardTitle>{isSi ? "විශ්වාසය" : "Reliability"}</CardTitle>
            <CardDescription>{isSi ? "වේලාවට ගරු කිරීම" : "Transparent scheduling"}</CardDescription>
          </CardHeader>
          <p className="text-xs text-[var(--text-muted)]">
            {isSi
              ? "අපගේ අන්තර්ජාල වෙන්කිරීම් පද්ධතිය මගින් පෝලිම් වල රැඳීසිටීම අවම කරයි."
              : "Guaranteed transactional bookings with minimal wait times."}
          </p>
        </Card>
      </div>

      {/* Back / Book CTA */}
      <div className="mt-12 text-center">
        <Link href={`/${locale}/book`}>
          <Button size="lg" variant="primary">
            {isSi ? "දැන්ම වේලාවක් වෙන්කරගන්න" : "Experience RUKA BARBER"}
          </Button>
        </Link>
      </div>
    </div>
  );
}
