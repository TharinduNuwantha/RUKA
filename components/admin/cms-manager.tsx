"use client";

import React, { useState } from "react";
import type {
  CmsSection,
  GalleryItem,
  Promotion,
  CustomerReview,
  ReviewModerationStatus,
} from "@/types/database";

interface CmsManagerProps {
  initialSections: CmsSection[];
  initialGallery: GalleryItem[];
  initialPromotions: Promotion[];
  initialReviews: CustomerReview[];
}

export function CmsManager({
  initialSections,
  initialGallery,
  initialPromotions,
  initialReviews,
}: CmsManagerProps) {
  const [tab, setTab] = useState<"sections" | "gallery" | "promotions" | "reviews">("sections");
  const [sections, setSections] = useState(initialSections);
  const [gallery, setGallery] = useState(initialGallery);
  const [promotions, setPromotions] = useState(initialPromotions);
  const [reviews, setReviews] = useState(initialReviews);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const reloadCms = async () => {
    const res = await fetch("/api/admin/cms");
    const data = await res.json();
    if (data.success) {
      setSections(data.sections);
      setGallery(data.gallery);
      setPromotions(data.promotions);
      setReviews(data.reviews);
    }
  };

  const handleModerateReview = async (reviewId: string, status: ReviewModerationStatus) => {
    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resource: "review_moderate",
          payload: { reviewId, status },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);
      await reloadCms();
      setMsg({ type: "success", text: `Review marked as ${status}.` });
    } catch (err: unknown) {
      setMsg({ type: "error", text: err instanceof Error ? err.message : "Moderation failed." });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex border-b border-stone-800 gap-4">
        {(["sections", "gallery", "promotions", "reviews"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`py-2.5 px-4 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors ${
              tab === t
                ? "border-amber-500 text-amber-400"
                : "border-transparent text-stone-400 hover:text-stone-200"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {msg && (
        <div
          className={`p-3 rounded-lg text-xs ${
            msg.type === "success"
              ? "bg-emerald-950/60 border border-emerald-500/30 text-emerald-300"
              : "bg-red-950/60 border border-red-500/30 text-red-300"
          }`}
        >
          {msg.text}
        </div>
      )}

      {tab === "sections" && (
        <div className="space-y-3">
          {sections.map((s) => (
            <div key={s.id} className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-mono text-xs text-amber-400">{s.section_key}</span>
                <span className="px-2 py-0.5 rounded bg-stone-800 text-[10px] uppercase text-stone-300">
                  {s.status}
                </span>
              </div>
              <p className="font-semibold text-stone-100 text-sm">{s.title_en}</p>
              <p className="text-xs text-stone-400">{s.title_si}</p>
            </div>
          ))}
        </div>
      )}

      {tab === "gallery" && (
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-6">
          <p className="text-xs text-stone-400 mb-3">
            Public gallery items ({gallery.length}). Customer private reference photos are strictly isolated.
          </p>
          {gallery.length === 0 ? (
            <p className="text-xs text-stone-500">No gallery items uploaded yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {gallery.map((g) => (
                <div key={g.id} className="p-3 bg-stone-950 border border-stone-800 rounded-lg text-xs">
                  <p className="font-semibold text-stone-200">{g.caption_en}</p>
                  <p className="text-stone-400">Alt: {g.alt_text_en}</p>
                  <p className="text-stone-500">Rights: {g.rights_source}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "promotions" && (
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-6">
          <p className="text-xs text-stone-400 mb-3">Promotions ({promotions.length})</p>
          {promotions.length === 0 ? (
            <p className="text-xs text-stone-500">No promotions configured.</p>
          ) : (
            <div className="space-y-2">
              {promotions.map((p) => (
                <div key={p.id} className="p-3 bg-stone-950 border border-stone-800 rounded-lg text-xs flex justify-between">
                  <span>
                    <strong className="text-amber-400 font-mono">{p.code}</strong> — {p.title_en} ({p.discount_percent}%)
                  </span>
                  <span className="text-stone-400">{p.is_published ? "Published" : "Draft"}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "reviews" && (
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-6 space-y-3">
          {reviews.length === 0 ? (
            <p className="text-xs text-stone-500">No customer reviews submitted yet.</p>
          ) : (
            reviews.map((r) => (
              <div
                key={r.id}
                className="p-4 bg-stone-950 border border-stone-800 rounded-lg flex flex-wrap justify-between items-center gap-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-stone-100">
                    {r.customer_name} ({r.rating}/5 ★) —{" "}
                    <span className="uppercase text-amber-400">{r.status}</span>
                  </p>
                  <p className="text-stone-300 mt-1">{r.comment_en}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleModerateReview(r.id, "approved")}
                    className="px-2.5 py-1 bg-emerald-600/20 text-emerald-300 rounded hover:bg-emerald-600/30"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleModerateReview(r.id, "rejected")}
                    className="px-2.5 py-1 bg-red-600/20 text-red-300 rounded hover:bg-red-600/30"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
