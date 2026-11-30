"use client";

import React, { useState } from "react";
import type { GalleryItem, Promotion, CustomerReview } from "@/types/database";

interface GalleryShowcaseProps {
  locale: "en" | "si";
  gallery: GalleryItem[];
  promotions: Promotion[];
  reviews: CustomerReview[];
}

export function GalleryShowcase({
  locale,
  gallery,
  promotions,
  reviews,
}: GalleryShowcaseProps) {
  const isSi = locale === "si";
  const [customerName, setCustomerName] = useState("");
  const [rating, setRating] = useState(5);
  const [commentEn, setCommentEn] = useState("");
  const [bookingRef, setBookingRef] = useState("");
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/cms/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          rating,
          commentEn,
          bookingReference: bookingRef || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);
      setSubmittedMsg(
        isSi
          ? "ස්තූතියි! ඔබගේ අදහස සමාලෝචනය සඳහා යොමු කරන ලදී."
          : "Thank you! Your review has been submitted for moderation."
      );
      setCustomerName("");
      setCommentEn("");
      setBookingRef("");
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to submit review.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-14">
      {/* Active Promotions */}
      {promotions.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold font-serif text-amber-400">
            {isSi ? "වත්මන් විශේෂ දීමනා" : "Active Salon Promotions"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {promotions.map((promo) => (
              <div
                key={promo.id}
                className="bg-stone-900 border border-amber-500/30 rounded-xl p-6 space-y-2"
              >
                <div className="flex justify-between items-start gap-2">
                  <h3 className="text-lg font-semibold text-stone-100">
                    {isSi ? promo.title_si : promo.title_en}
                  </h3>
                  <span className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 font-mono text-xs font-bold">
                    {promo.discount_percent}% OFF
                  </span>
                </div>
                <p className="text-sm text-stone-300">
                  {isSi ? promo.description_si : promo.description_en}
                </p>
                <p className="text-xs text-stone-500 font-mono">
                  Code: <strong className="text-amber-400">{promo.code}</strong> •{" "}
                  {isSi ? promo.terms_si : promo.terms_en}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Gallery Section (Graceful fallback when empty or media fails) */}
      <section className="space-y-4">
        <h1 className="text-3xl font-bold font-serif text-stone-100">
          {isSi ? "RUKA ගැලරිය" : "RUKA Style Gallery"}
        </h1>
        {gallery.length === 0 ? (
          <div className="bg-stone-900/60 border border-stone-800 rounded-xl p-8 text-center text-sm text-stone-400">
            {isSi
              ? "අනුමත ශ්‍රී ලාංකික කොණ්ඩා මෝස්තර ඡායාරූප ඉක්මනින් එකතු වනු ඇත."
              : "Curated gallery photography is being prepared by our Colombo studio team."}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {gallery.map((item) => (
              <figure
                key={item.id}
                className="bg-stone-900 border border-stone-800 rounded-xl overflow-hidden"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image_url}
                  alt={isSi ? item.alt_text_si : item.alt_text_en}
                  className="w-full h-64 object-cover bg-stone-950"
                />
                <figcaption className="p-4 text-sm text-stone-200">
                  {isSi ? item.caption_si : item.caption_en}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      {/* Approved Genuine Customer Reviews */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 space-y-4">
          <h2 className="text-2xl font-bold font-serif text-stone-100">
            {isSi ? "පාරිභෝගික අදහස්" : "Verified Guest Reviews"}
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-stone-400">
              {isSi
                ? "තවමත් අනුමත කළ පාරිභෝගික අදහස් නොමැත."
                : "No published reviews yet. Be the first guest to share your experience."}
            </p>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-2"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-stone-100 text-sm">
                      {rev.customer_name}
                    </span>
                    <span className="text-amber-400 text-xs font-mono">
                      {"★".repeat(rev.rating)}
                      {"☆".repeat(5 - rev.rating)}
                    </span>
                  </div>
                  <p className="text-sm text-stone-300">
                    {isSi && rev.comment_si ? rev.comment_si : rev.comment_en}
                  </p>
                  {rev.is_verified_visit && (
                    <span className="inline-block text-[10px] uppercase tracking-wider text-emerald-400 font-semibold">
                      ✓ Verified Booking
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Review Form */}
        <div className="lg:col-span-2 bg-stone-900 border border-stone-800 rounded-xl p-6 space-y-4">
          <h3 className="text-lg font-semibold text-amber-400">
            {isSi ? "ඔබගේ අදහස එක් කරන්න" : "Leave a Review"}
          </h3>
          {submittedMsg && (
            <div className="p-3 rounded bg-emerald-950/60 border border-emerald-500/30 text-xs text-emerald-300">
              {submittedMsg}
            </div>
          )}
          {errorMsg && (
            <div className="p-3 rounded bg-red-950/60 border border-red-500/30 text-xs text-red-300">
              {errorMsg}
            </div>
          )}
          <form onSubmit={handleSubmitReview} className="space-y-3">
            <div>
              <label className="block text-xs text-stone-400 mb-1">
                {isSi ? "ඔබගේ නම" : "Your Name"}
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-xs text-stone-200"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-stone-400 mb-1">
                  {isSi ? "ශ්‍රේණිගත කිරීම" : "Rating"}
                </label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-xs text-stone-200"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Stars
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-stone-400 mb-1">
                  {isSi ? "වෙන්කිරීමේ අංකය (විකල්ප)" : "Booking Ref (Optional)"}
                </label>
                <input
                  type="text"
                  placeholder="RK-..."
                  value={bookingRef}
                  onChange={(e) => setBookingRef(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-xs text-stone-200 font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-stone-400 mb-1">
                {isSi ? "ඔබගේ අත්දැකීම" : "Your Experience"}
              </label>
              <textarea
                rows={3}
                required
                value={commentEn}
                onChange={(e) => setCommentEn(e.target.value)}
                className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-xs text-stone-200"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 px-4 rounded-lg bg-amber-600 hover:bg-amber-500 text-stone-950 font-semibold text-xs transition-colors"
            >
              {isSi ? "අදහස යොමු කරන්න" : "Submit for Moderation"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
