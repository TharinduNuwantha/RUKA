"use client";

import * as React from "react";
import type { MembershipPlanWithEntitlements } from "@/server/membership/plans";
import type { Service, ServiceCategory } from "@/types/database";
import { formatLKR } from "@/lib/formatters";
import type { SupportedLocale } from "@/lib/constants";
import { Button, Input, Badge, Dialog } from "@/components/ui";

interface Props {
  initialPlans: MembershipPlanWithEntitlements[];
  services: Service[];
  categories: ServiceCategory[];
  locale: SupportedLocale;
}

export function MembershipPlanManager({
  initialPlans,
  services,
  categories,
  locale,
}: Props) {
  const isSi = locale === "si";

  const [plans, setPlans] = React.useState<MembershipPlanWithEntitlements[]>(initialPlans);
  const [selectedPlan, setSelectedPlan] = React.useState<MembershipPlanWithEntitlements | null>(null);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [isEntitlementDialogOpen, setIsEntitlementDialogOpen] = React.useState(false);
  const [previewPlan, setPreviewPlan] = React.useState<MembershipPlanWithEntitlements | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  // Plan Form State
  const [planForm, setPlanForm] = React.useState({
    id: "",
    code: "",
    name_en: "",
    name_si: "",
    description_en: "",
    description_si: "",
    price_lkr: 1690,
    cycle_days: 30,
    is_active: true,
    is_published: false,
    display_order: 1,
    terms_en: "",
    terms_si: "",
  });

  // Entitlements Editor State
  const [entitlementsList, setEntitlementsList] = React.useState<
    {
      id?: string;
      title_en: string;
      title_si: string;
      service_id: string | null;
      category_id: string | null;
      credit_quantity: number;
      discount_percentage: number;
      is_discount_eligible: boolean;
      preferred_barber_access: boolean;
      early_booking_access: boolean;
    }[]
  >([]);

  const openCreateDialog = () => {
    setSelectedPlan(null);
    setPlanForm({
      id: "",
      code: "",
      name_en: "",
      name_si: "",
      description_en: "",
      description_si: "",
      price_lkr: 1690,
      cycle_days: 30,
      is_active: true,
      is_published: false,
      display_order: plans.length + 1,
      terms_en: "Valid for 30 days from activation. Unused credits expire at end of cycle.",
      terms_si: "ක්‍රියාත්මක කළ දින සිට දින 30ක් වලංගු වේ. භාවිත නොකළ වාර අවසානයේදී කල් ඉකුත් වේ.",
    });
    setFormError(null);
    setIsDialogOpen(true);
  };

  const openEditDialog = (plan: MembershipPlanWithEntitlements) => {
    setSelectedPlan(plan);
    setPlanForm({
      id: plan.id,
      code: plan.code,
      name_en: plan.name_en,
      name_si: plan.name_si,
      description_en: plan.description_en || "",
      description_si: plan.description_si || "",
      price_lkr: plan.price_lkr,
      cycle_days: plan.cycle_days,
      is_active: plan.is_active,
      is_published: plan.is_published,
      display_order: plan.display_order,
      terms_en: plan.terms_en || "",
      terms_si: plan.terms_si || "",
    });
    setFormError(null);
    setIsDialogOpen(true);
  };

  const openEntitlementsDialog = (plan: MembershipPlanWithEntitlements) => {
    setSelectedPlan(plan);
    setEntitlementsList(
      plan.entitlements.map((e) => ({
        id: e.id,
        title_en: e.title_en,
        title_si: e.title_si,
        service_id: e.service_id,
        category_id: e.category_id,
        credit_quantity: e.credit_quantity,
        discount_percentage: e.discount_percentage,
        is_discount_eligible: e.is_discount_eligible,
        preferred_barber_access: e.preferred_barber_access,
        early_booking_access: e.early_booking_access,
      }))
    );
    setFormError(null);
    setIsEntitlementDialogOpen(true);
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError(null);

    try {
      const res = await fetch("/api/admin/memberships/plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(planForm),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save plan");

      if (planForm.id) {
        setPlans((prev) =>
          prev.map((p) =>
            p.id === planForm.id ? { ...p, ...data.plan } : p
          )
        );
      } else {
        setPlans((prev) => [...prev, { ...data.plan, entitlements: [] }]);
      }
      setIsDialogOpen(false);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Error saving plan");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTogglePublish = async (plan: MembershipPlanWithEntitlements) => {
    const nextState = !plan.is_published;
    if (
      nextState &&
      !confirm(
        isSi
          ? "මෙම පැකේජය ප්‍රසිද්ධ කිරීමට ඔබට සහතිකද? ගනුදෙනුකරුවන්ට මෙය වහාම දිස්වනු ඇත."
          : "Are you sure you want to publish this package? It will immediately become visible to customers."
      )
    ) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/memberships/plans/${plan.id}/publish`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_published: nextState }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to toggle status");

      setPlans((prev) =>
        prev.map((p) => (p.id === plan.id ? { ...p, is_published: nextState } : p))
      );
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to toggle publish status");
    }
  };

  const handleSaveEntitlements = async () => {
    if (!selectedPlan) return;
    setIsSubmitting(true);
    setFormError(null);

    try {
      const res = await fetch(
        `/api/admin/memberships/plans/${selectedPlan.id}/entitlements`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ entitlements: entitlementsList }),
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save entitlements");

      setPlans((prev) =>
        prev.map((p) =>
          p.id === selectedPlan.id ? { ...p, entitlements: data.entitlements } : p
        )
      );
      setIsEntitlementDialogOpen(false);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Error saving entitlements");
    } finally {
      setIsSubmitting(false);
    }
  };

  const addEntitlementRow = () => {
    setEntitlementsList((prev) => [
      ...prev,
      {
        title_en: "1 Classic Service",
        title_si: "සේවාව 1ක්",
        service_id: services[0]?.id || null,
        category_id: null,
        credit_quantity: 1,
        discount_percentage: 0,
        is_discount_eligible: false,
        preferred_barber_access: false,
        early_booking_access: false,
      },
    ]);
  };

  const removeEntitlementRow = (index: number) => {
    setEntitlementsList((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#191714] border border-[#68442E]/30 p-5 rounded-lg">
        <div>
          <h2 className="text-xl font-bold text-[#E7DFD0]">
            {isSi ? "සාමාජිකත්ව සැලසුම් සහ වරප්‍රසාද කළමනාකරණය" : "Membership Plans & Entitlements"}
          </h2>
          <p className="text-sm text-[#C7B89C] mt-1">
            {isSi
              ? "මිල, වලංගු කාලය (දින 30), ඇතුළත් සේවා වාර සහ වට්ටම් නීති මෙහෙයවන්න."
              : "Manage 30-day membership packages, included service credits, and privilege rules."}
          </p>
        </div>
        <Button
          onClick={openCreateDialog}
          className="bg-[#B18A58] hover:bg-[#B18A58]/90 text-[#191714] font-semibold"
        >
          {isSi ? "+ නව පැකේජයක් සාදන්න" : "+ Create New Plan"}
        </Button>
      </div>

      {/* Plan Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className="flex flex-col justify-between bg-[#191714] border border-[#68442E]/40 rounded-xl p-6 relative overflow-hidden shadow-lg transition-all hover:border-[#B18A58]/60"
          >
            {/* Status Ribbons */}
            <div className="flex items-center justify-between gap-2 mb-4">
              <span className="text-xs font-mono uppercase tracking-wider text-[#C7B89C]">
                {plan.code}
              </span>
              <div className="flex items-center gap-1.5">
                {plan.is_published ? (
                  <Badge variant="success" className="text-xs">
                    {isSi ? "ප්‍රසිද්ධයි (Live)" : "Published"}
                  </Badge>
                ) : (
                  <Badge variant="warning" className="text-xs bg-[#B18A58]/20 text-[#B18A58]">
                    {isSi ? "කටු කෙටුම (Draft)" : "Draft Proposal"}
                  </Badge>
                )}
                {!plan.is_active && (
                  <Badge variant="danger" className="text-xs">
                    {isSi ? "අක්‍රියයි" : "Inactive"}
                  </Badge>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold text-[#E7DFD0]">
                {isSi ? plan.name_si : plan.name_en}
              </h3>
              <p className="text-xs text-[#C7B89C]/80 mt-1 line-clamp-2">
                {isSi ? plan.description_si : plan.description_en}
              </p>

              {/* Price & Cycle */}
              <div className="my-5 p-4 rounded-lg bg-[#68442E]/10 border border-[#68442E]/20">
                <div className="text-2xl font-black text-[#B18A58]">
                  {formatLKR(plan.price_lkr)}
                </div>
                <div className="text-xs text-[#C7B89C] mt-0.5">
                  {isSi ? `දින ${plan.cycle_days}ක චක්‍රයක්` : `per ${plan.cycle_days}-day cycle`}
                </div>
              </div>

              {/* Entitlements List */}
              <div className="space-y-2 mb-6">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#C7B89C]">
                  {isSi ? "ඇතුළත් වරප්‍රසාද" : "Included Entitlements"} ({plan.entitlements.length})
                </div>
                {plan.entitlements.length === 0 ? (
                  <p className="text-xs italic text-[#C7B89C]/60">
                    {isSi ? "කිසිදු වරප්‍රසාදයක් ඇතුළත් කර නැත" : "No entitlements configured"}
                  </p>
                ) : (
                  <ul className="space-y-1.5 text-xs text-[#E7DFD0]">
                    {plan.entitlements.map((e, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#B18A58] font-bold">✓</span>
                        <span>{isSi ? e.title_si : e.title_en}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-[#68442E]/30 flex flex-col gap-2">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openEditDialog(plan)}
                  className="border-[#68442E] text-[#E7DFD0] hover:bg-[#68442E]/20 text-xs"
                >
                  {isSi ? "සංස්කරණය" : "Edit Plan"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openEntitlementsDialog(plan)}
                  className="border-[#68442E] text-[#E7DFD0] hover:bg-[#68442E]/20 text-xs"
                >
                  {isSi ? "වරප්‍රසාද සකසන්න" : "Entitlements"}
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setPreviewPlan(plan)}
                  className="flex-1 text-xs text-[#C7B89C] hover:text-[#E7DFD0]"
                >
                  {isSi ? "පෙරදසුන" : "Preview Card"}
                </Button>
                <Button
                  size="sm"
                  variant={plan.is_published ? "danger" : "secondary"}
                  onClick={() => handleTogglePublish(plan)}
                  className="flex-1 text-xs"
                >
                  {plan.is_published
                    ? isSi ? "අප්‍රකාශිත කරන්න" : "Unpublish"
                    : isSi ? "ප්‍රසිද්ධ කරන්න" : "Publish Live"}
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Create Plan Dialog */}
      <Dialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        title={selectedPlan ? (isSi ? "සැලසුම සංස්කරණය" : "Edit Membership Plan") : (isSi ? "නව සැලසුමක් සාදන්න" : "Create Membership Plan")}
      >
        <form onSubmit={handleSavePlan} className="space-y-4 text-left">
          {formError && (
            <div className="p-3 text-xs bg-red-950/60 border border-red-500/50 text-red-200 rounded-md">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#C7B89C] mb-1">
                {isSi ? "කේතය (Code)" : "Plan Code / Slug"}
              </label>
              <Input
                required
                value={planForm.code}
                onChange={(e) => setPlanForm({ ...planForm, code: e.target.value })}
                placeholder="e.g. signature"
                className="bg-[#191714] border-[#68442E]/50 text-[#E7DFD0]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#C7B89C] mb-1">
                {isSi ? "මිල (LKR)" : "Price (LKR Whole Rupees)"}
              </label>
              <Input
                required
                type="number"
                min="0"
                step="1"
                value={planForm.price_lkr}
                onChange={(e) => setPlanForm({ ...planForm, price_lkr: parseInt(e.target.value) || 0 })}
                className="bg-[#191714] border-[#68442E]/50 text-[#E7DFD0]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#C7B89C] mb-1">
                {isSi ? "නම (English)" : "Name (English)"}
              </label>
              <Input
                required
                value={planForm.name_en}
                onChange={(e) => setPlanForm({ ...planForm, name_en: e.target.value })}
                placeholder="RUKA Signature"
                className="bg-[#191714] border-[#68442E]/50 text-[#E7DFD0]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#C7B89C] mb-1">
                {isSi ? "නම (සිංහල)" : "Name (Sinhala)"}
              </label>
              <Input
                required
                value={planForm.name_si}
                onChange={(e) => setPlanForm({ ...planForm, name_si: e.target.value })}
                placeholder="රුකා සිග්නේචර්"
                className="bg-[#191714] border-[#68442E]/50 text-[#E7DFD0]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#C7B89C] mb-1">
                {isSi ? "විස්තරය (English)" : "Description (English)"}
              </label>
              <textarea
                rows={2}
                value={planForm.description_en}
                onChange={(e) => setPlanForm({ ...planForm, description_en: e.target.value })}
                className="w-full text-xs p-2.5 rounded bg-[#191714] border border-[#68442E]/50 text-[#E7DFD0]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#C7B89C] mb-1">
                {isSi ? "විස්තරය (සිංහල)" : "Description (Sinhala)"}
              </label>
              <textarea
                rows={2}
                value={planForm.description_si}
                onChange={(e) => setPlanForm({ ...planForm, description_si: e.target.value })}
                className="w-full text-xs p-2.5 rounded bg-[#191714] border border-[#68442E]/50 text-[#E7DFD0]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#C7B89C] mb-1">
                {isSi ? "චක්‍රයේ දිග (දින)" : "Cycle Length (Days)"}
              </label>
              <Input
                type="number"
                min="1"
                value={planForm.cycle_days}
                onChange={(e) => setPlanForm({ ...planForm, cycle_days: parseInt(e.target.value) || 30 })}
                className="bg-[#191714] border-[#68442E]/50 text-[#E7DFD0]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#C7B89C] mb-1">
                {isSi ? "ප්‍රදර්ශන අනුපිළිවෙල" : "Display Order"}
              </label>
              <Input
                type="number"
                min="0"
                value={planForm.display_order}
                onChange={(e) => setPlanForm({ ...planForm, display_order: parseInt(e.target.value) || 1 })}
                className="bg-[#191714] border-[#68442E]/50 text-[#E7DFD0]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#C7B89C] mb-1">
                {isSi ? "කොන්දේසි (English)" : "Terms (English)"}
              </label>
              <textarea
                rows={2}
                value={planForm.terms_en}
                onChange={(e) => setPlanForm({ ...planForm, terms_en: e.target.value })}
                className="w-full text-xs p-2.5 rounded bg-[#191714] border border-[#68442E]/50 text-[#E7DFD0]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#C7B89C] mb-1">
                {isSi ? "කොන්දේසි (සිංහල)" : "Terms (Sinhala)"}
              </label>
              <textarea
                rows={2}
                value={planForm.terms_si}
                onChange={(e) => setPlanForm({ ...planForm, terms_si: e.target.value })}
                className="w-full text-xs p-2.5 rounded bg-[#191714] border border-[#68442E]/50 text-[#E7DFD0]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#68442E]/30 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              className="border-[#68442E] text-[#E7DFD0]"
            >
              {isSi ? "අවලංගු කරන්න" : "Cancel"}
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#B18A58] hover:bg-[#B18A58]/90 text-[#191714] font-semibold"
            >
              {isSubmitting ? (isSi ? "සුරකිමින්..." : "Saving...") : (isSi ? "සුරකින්න" : "Save Plan")}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Entitlements Editor Dialog */}
      <Dialog
        isOpen={isEntitlementDialogOpen}
        onClose={() => setIsEntitlementDialogOpen(false)}
        title={isSi ? "වරප්‍රසාද සහ සේවා ණය නීති" : `Configure Entitlements — ${selectedPlan?.name_en || ""}`}
      >
        <div className="space-y-4 text-left max-h-[70vh] overflow-y-auto pr-1">
          {formError && (
            <div className="p-3 text-xs bg-red-950/60 border border-red-500/50 text-red-200 rounded-md">
              {formError}
            </div>
          )}

          <div className="flex items-center justify-between">
            <p className="text-xs text-[#C7B89C]">
              {isSi
                ? "ඇතුළත් සේවා වාර, වට්ටම් සහ වෙන්කිරීම් වරප්‍රසාද මෙහෙයවන්න (අසීමිත වාර අවසර නැත)."
                : "Manage exact credit quotas, add-on discounts, and barber booking rules (No unlimited entitlements)."}
            </p>
            <Button
              type="button"
              size="sm"
              onClick={addEntitlementRow}
              className="bg-[#B18A58] text-[#191714] text-xs font-semibold"
            >
              {isSi ? "+ වරප්‍රසාදයක් එක්කරන්න" : "+ Add Entitlement"}
            </Button>
          </div>

          <div className="space-y-4">
            {entitlementsList.map((ent, idx) => (
              <div
                key={idx}
                className="p-3.5 bg-[#191714] border border-[#68442E]/40 rounded-lg space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#B18A58]">#{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeEntitlementRow(idx)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    {isSi ? "ඉවත් කරන්න" : "Remove"}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Input
                    required
                    placeholder="Title (English)"
                    value={ent.title_en}
                    onChange={(e) => {
                      const updated = [...entitlementsList];
                      if (updated[idx]) {
                        updated[idx].title_en = e.target.value;
                        setEntitlementsList(updated);
                      }
                    }}
                    className="bg-black/40 border-[#68442E]/50 text-[#E7DFD0] text-xs"
                  />
                  <Input
                    required
                    placeholder="Title (Sinhala)"
                    value={ent.title_si}
                    onChange={(e) => {
                      const updated = [...entitlementsList];
                      if (updated[idx]) {
                        updated[idx].title_si = e.target.value;
                        setEntitlementsList(updated);
                      }
                    }}
                    className="bg-black/40 border-[#68442E]/50 text-[#E7DFD0] text-xs"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] text-[#C7B89C] mb-1">
                      {isSi ? "සේවා වාර ගණන" : "Credits / Quantity"}
                    </label>
                    <Input
                      type="number"
                      min="0"
                      value={ent.credit_quantity}
                      onChange={(e) => {
                        const updated = [...entitlementsList];
                        if (updated[idx]) {
                          updated[idx].credit_quantity = parseInt(e.target.value) || 0;
                          setEntitlementsList(updated);
                        }
                      }}
                      className="bg-black/40 border-[#68442E]/50 text-[#E7DFD0] text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-[#C7B89C] mb-1">
                      {isSi ? "වට්ටම් %" : "Discount %"}
                    </label>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={ent.discount_percentage}
                      onChange={(e) => {
                        const updated = [...entitlementsList];
                        if (updated[idx]) {
                          updated[idx].discount_percentage = parseInt(e.target.value) || 0;
                          setEntitlementsList(updated);
                        }
                      }}
                      className="bg-black/40 border-[#68442E]/50 text-[#E7DFD0] text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-[#C7B89C] mb-1">
                      {isSi ? "අදාළ සේවාව" : "Linked Service"}
                    </label>
                    <select
                      value={ent.service_id || ""}
                      onChange={(e) => {
                        const updated = [...entitlementsList];
                        if (updated[idx]) {
                          updated[idx].service_id = e.target.value || null;
                          setEntitlementsList(updated);
                        }
                      }}
                      className="w-full text-xs p-2 rounded bg-black/40 border border-[#68442E]/50 text-[#E7DFD0]"
                    >
                      <option value="">{isSi ? "-- සේවාවක් තෝරන්න --" : "-- Any / Category Rule --"}</option>
                      {categories.map((cat) => (
                        <optgroup key={cat.id} label={isSi ? cat.name_si : cat.name_en}>
                          {services
                            .filter((s) => s.category_id === cat.id)
                            .map((s) => (
                              <option key={s.id} value={s.id}>
                                {isSi ? s.name_si : s.name_en} ({formatLKR(s.price_lkr)})
                              </option>
                            ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Flags */}
                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#E7DFD0]">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={ent.is_discount_eligible}
                      onChange={(e) => {
                        const updated = [...entitlementsList];
                        if (updated[idx]) {
                          updated[idx].is_discount_eligible = e.target.checked;
                          setEntitlementsList(updated);
                        }
                      }}
                    />
                    <span>{isSi ? "අමතර සේවා වට්ටම" : "Eligible Add-on Discount"}</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={ent.preferred_barber_access}
                      onChange={(e) => {
                        const updated = [...entitlementsList];
                        if (updated[idx]) {
                          updated[idx].preferred_barber_access = e.target.checked;
                          setEntitlementsList(updated);
                        }
                      }}
                    />
                    <span>{isSi ? "කැමති බාබර්වරයා" : "Preferred Barber Access"}</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={ent.early_booking_access}
                      onChange={(e) => {
                        const updated = [...entitlementsList];
                        if (updated[idx]) {
                          updated[idx].early_booking_access = e.target.checked;
                          setEntitlementsList(updated);
                        }
                      }}
                    />
                    <span>{isSi ? "කල්තියා වෙන්කිරීම" : "Early Booking Access"}</span>
                  </label>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#68442E]/30 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsEntitlementDialogOpen(false)}
              className="border-[#68442E] text-[#E7DFD0]"
            >
              {isSi ? "අවලංගු කරන්න" : "Cancel"}
            </Button>
            <Button
              type="button"
              onClick={handleSaveEntitlements}
              disabled={isSubmitting}
              className="bg-[#B18A58] hover:bg-[#B18A58]/90 text-[#191714] font-semibold"
            >
              {isSubmitting ? (isSi ? "සුරකිමින්..." : "Saving...") : (isSi ? "වරප්‍රසාද සුරකින්න" : "Save Entitlements")}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Public Preview Modal */}
      {previewPlan && (
        <Dialog
          isOpen={!!previewPlan}
          onClose={() => setPreviewPlan(null)}
          title={isSi ? "ප්‍රසිද්ධ පෙනුමේ පෙරදසුන" : "Public Customer View Preview"}
        >
          <div className="p-6 bg-[#191714] border border-[#B18A58]/50 rounded-xl max-w-sm mx-auto text-left space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-mono text-[#B18A58]">
                {previewPlan.code}
              </span>
              <span className="text-xs bg-[#68442E]/30 text-[#C7B89C] px-2 py-0.5 rounded">
                30 Days
              </span>
            </div>
            <div>
              <h4 className="text-2xl font-bold text-[#E7DFD0]">
                {isSi ? previewPlan.name_si : previewPlan.name_en}
              </h4>
              <p className="text-xs text-[#C7B89C] mt-1">
                {isSi ? previewPlan.description_si : previewPlan.description_en}
              </p>
            </div>
            <div className="text-3xl font-black text-[#B18A58]">
              {formatLKR(previewPlan.price_lkr)}
            </div>
            <div className="space-y-2 pt-2 border-t border-[#68442E]/40 text-xs text-[#E7DFD0]">
              {previewPlan.entitlements.map((e, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-[#B18A58]">✓</span>
                  <span>{isSi ? e.title_si : e.title_en}</span>
                </div>
              ))}
            </div>
            {previewPlan.terms_en && (
              <p className="text-[10px] text-[#C7B89C]/70 pt-2 border-t border-[#68442E]/30">
                {isSi ? previewPlan.terms_si : previewPlan.terms_en}
              </p>
            )}
            <Button disabled className="w-full bg-[#B18A58] text-[#191714] font-semibold text-xs mt-2">
              {isSi ? "පැකේජය තෝරන්න (පෙරදසුන)" : "Select Package (Preview)"}
            </Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
