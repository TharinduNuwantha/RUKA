import type { Metadata } from "next";
import type { SupportedLocale } from "@/lib/constants";
import { AboutExperience } from "@/components/public/about-experience";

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
  return <AboutExperience locale={locale} />;
}
