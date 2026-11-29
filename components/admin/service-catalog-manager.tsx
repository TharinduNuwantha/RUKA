"use client";

import * as React from "react";
import type { Service, ServiceCategory } from "@/server/catalog/service";
import { formatLKR, formatDuration } from "@/lib/formatters";
import type { SupportedLocale } from "@/lib/constants";
import { Button, Input, Badge, Dialog } from "@/components/ui";

interface Props {
  initialCategories: ServiceCategory[];
  initialServices: Service[];
  locale: SupportedLocale;
}

export function ServiceCatalogManager({
  initialCategories,
  initialServices,
  locale,
}: Props) {
  const isSi = locale === "si";

  const [categories] = React.useState<ServiceCategory[]>(initialCategories);
  const [services, setServices] = React.useState<Service[]>(initialServices);
  const [selectedCategory, setSelectedCategory] = React.useState<string>("all");
  const [searchQuery, setSearchQuery] = React.useState("");

  // Modal State
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [editingService, setEditingService] = React.useState<Service | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  // Form Fields
  const [formData, setFormData] = React.useState({
    category_id: categories[0]?.id || "",
    code: "",
    name_en: "",
    name_si: "",
    description_en: "",
    description_si: "",
    price_lkr: 1500,
    duration_minutes: 30,
    buffer_minutes: 5,
    is_quote_required: false,
    is_active: true,
  });

  const openCreateDialog = () => {
    setEditingService(null);
    setFormData({
      category_id: categories[0]?.id || "",
      code: "",
      name_en: "",
      name_si: "",
      description_en: "",
      description_si: "",
      price_lkr: 1500,
      duration_minutes: 30,
      buffer_minutes: 5,
      is_quote_required: false,
      is_active: true,
    });
    setFormError(null);
    setIsDialogOpen(true);
  };

  const openEditDialog = (service: Service) => {
    setEditingService(service);
    setFormData({
      category_id: service.category_id,
      code: service.code,
      name_en: service.name_en,
      name_si: service.name_si,
      description_en: service.description_en || "",
      description_si: service.description_si || "",
      price_lkr: service.price_lkr,
      duration_minutes: service.duration_minutes,
      buffer_minutes: service.buffer_minutes,
      is_quote_required: service.is_quote_required,
      is_active: service.is_active,
    });
    setFormError(null);
    setIsDialogOpen(true);
  };

  const handleToggleActive = async (service: Service) => {
    const nextStatus = !service.is_active;
    try {
      const res = await fetch("/api/admin/services", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceId: service.id, isActive: nextStatus }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update status");
      }

      setServices((prev) =>
        prev.map((s) => (s.id === service.id ? { ...s, is_active: nextStatus } : s))
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to toggle status";
      alert(message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError(null);

    if (formData.price_lkr < 0) {
      setFormError(isSi ? "මිල 0 ට වඩා වැඩි විය යුතුය" : "Price must be non-negative");
      setIsSubmitting(false);
      return;
    }

    if (formData.duration_minutes <= 0) {
      setFormError(isSi ? "කාලය මිනිත්තු 0 ට වඩා වැඩි විය යුතුය" : "Duration must be greater than 0");
      setIsSubmitting(false);
      return;
    }

    try {
      const payload = {
        id: editingService?.id,
        ...formData,
      };

      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save service");
      }

      if (editingService) {
        setServices((prev) => prev.map((s) => (s.id === data.service.id ? data.service : s)));
      } else {
        setServices((prev) => [...prev, data.service]);
      }

      setIsDialogOpen(false);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "An unexpected error occurred";
      setFormError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredServices = services.filter((s) => {
    const matchesCategory = selectedCategory === "all" || s.category_id === selectedCategory;
    const matchesSearch =
      s.name_en.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.name_si.includes(searchQuery) ||
      s.code.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Notice Banner */}
      <div className="rounded-sm border border-[var(--accent)]/30 bg-[var(--surface-raised)] p-4 text-xs text-[var(--text-muted)] space-y-1">
        <p className="font-semibold text-[var(--text-primary)]">
          {isSi ? "මිල සහ සේවා රෙගුලාසි (Price Governance):" : "Price Governance & Immutability Rules:"}
        </p>
        <p>
          {isSi
            ? "1. සේවාවක මිල හෝ කාලය සංශෝධනය කළද, පෙර වෙන්කළ පාරිභෝගිකයින්ගේ වෙන්කිරීම් වල මිල වෙනස් නොවේ (Immutable snapshot policy)."
            : "1. Modifying catalogue prices or durations does not alter historical bookings or existing appointment snapshots."}
        </p>
        <p>
          {isSi
            ? "2. ආරම්භක මිල ගණන් කෙටුම්පත් (Draft) මට්ටමේ පවතින අතර, හිමිකරු විසින් සනාථ කළ පසු සජීවී වේ."
            : "2. All newly entered brief prices are marked as draft/unconfirmed until explicitly verified by the salon owner."}
        </p>
      </div>

      {/* Control bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
        <div className="flex flex-1 gap-2 items-center">
          <Input
            placeholder={isSi ? "සේවාවේ නම හෝ කේතය අනුව සොයන්න..." : "Search services by name or code..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-xs text-xs"
          />

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="rounded-sm border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
          >
            <option value="all">{isSi ? "සියලුම කාණ්ඩ" : "All Categories"}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {isSi ? c.name_si : c.name_en}
              </option>
            ))}
          </select>
        </div>

        <Button onClick={openCreateDialog} variant="primary" size="sm">
          {isSi ? "+ නව සේවාවක් එකතු කරන්න" : "+ Add Service"}
        </Button>
      </div>

      {/* Services Table */}
      <div className="overflow-x-auto rounded-sm border border-[var(--border)] bg-[var(--surface)]">
        <table className="w-full text-left text-xs text-[var(--text-primary)]">
          <thead className="border-b border-[var(--border)] bg-[var(--surface-raised)] uppercase text-[10px] tracking-wider text-[var(--text-muted)]">
            <tr>
              <th className="px-4 py-3">{isSi ? "සේවාව" : "Service"}</th>
              <th className="px-4 py-3">{isSi ? "කාණ්ඩය" : "Category"}</th>
              <th className="px-4 py-3">{isSi ? "කාලය" : "Duration"}</th>
              <th className="px-4 py-3">{isSi ? "මිල (LKR)" : "Price (LKR)"}</th>
              <th className="px-4 py-3">{isSi ? "තත්ත්වය" : "Status"}</th>
              <th className="px-4 py-3 text-right">{isSi ? "ක්‍රියාමාර්ග" : "Actions"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {filteredServices.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-xs text-[var(--text-muted)]">
                  {isSi ? "ගැලපෙන සේවාවන් හමු නොවීය" : "No services found matching filters"}
                </td>
              </tr>
            ) : (
              filteredServices.map((service) => {
                const cat = categories.find((c) => c.id === service.category_id);
                return (
                  <tr key={service.id} className="hover:bg-[var(--surface-raised)]/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[var(--text-primary)]">
                        {isSi ? service.name_si : service.name_en}
                      </div>
                      <div className="text-[10px] font-mono text-[var(--text-muted)]">
                        {service.code}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-muted)]">
                      {cat ? (isSi ? cat.name_si : cat.name_en) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div>{formatDuration(service.duration_minutes, locale)}</div>
                      {service.buffer_minutes > 0 && (
                        <div className="text-[10px] text-[var(--text-muted)]">
                          +{service.buffer_minutes}m buffer
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[var(--accent)]">
                        {formatLKR(service.price_lkr, locale)}
                      </div>
                      {service.is_quote_required && (
                        <Badge variant="outline" className="text-[9px] px-1 py-0 border-[var(--accent)] text-[var(--accent)]">
                          {isSi ? "විමසීම මත" : "Quote Req."}
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={service.is_active ? "default" : "outline"} className="text-[10px]">
                        {service.is_active
                          ? isSi ? "සක්‍රීයයි" : "Active"
                          : isSi ? "අක්‍රීයයි" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button
                        onClick={() => openEditDialog(service)}
                        className="text-xs text-[var(--accent)] hover:underline"
                      >
                        {isSi ? "සංස්කරණය" : "Edit"}
                      </button>
                      <button
                        onClick={() => handleToggleActive(service)}
                        className={`text-xs ${
                          service.is_active ? "text-red-400 hover:text-red-300" : "text-emerald-400 hover:text-emerald-300"
                        } hover:underline`}
                      >
                        {service.is_active
                          ? isSi ? "අක්‍රීය කරන්න" : "Deactivate"
                          : isSi ? "සක්‍රීය කරන්න" : "Activate"}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal Dialog */}
      <Dialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        title={
          editingService
            ? isSi ? "සේවාව සංස්කරණය" : "Edit Service"
            : isSi ? "නව සේවාවක් නිර්මාණය" : "Create New Service"
        }
        description={
          isSi
            ? "ද්විභාෂා විස්තර සහ මිල නියමයන් ඇතුළත් කරන්න."
            : "Enter bilingual service specifications, durations and whole-rupee pricing."
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-sm bg-red-950/50 border border-red-500/50 p-2 text-xs text-red-200">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                {isSi ? "කාණ්ඩය" : "Category"}
              </label>
              <select
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                className="w-full rounded-sm border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-xs text-[var(--text-primary)]"
                required
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {isSi ? c.name_si : c.name_en}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                {isSi ? "කේතය (Unique Code)" : "Code (Unique identifier)"}
              </label>
              <Input
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                placeholder="e.g. skin_fade"
                required
                className="text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                Name (English)
              </label>
              <Input
                value={formData.name_en}
                onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                placeholder="Skin Fade & Shape"
                required
                className="text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                නම (සිංහල)
              </label>
              <Input
                value={formData.name_si}
                onChange={(e) => setFormData({ ...formData, name_si: e.target.value })}
                placeholder="ස්කින් ෆේඩ් සහ හැඩගැන්වීම"
                required
                className="text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                Description (English)
              </label>
              <textarea
                value={formData.description_en}
                onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                className="w-full rounded-sm border border-[var(--border)] bg-[var(--surface-raised)] p-2 text-xs text-[var(--text-primary)] h-16"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                විස්තරය (සිංහල)
              </label>
              <textarea
                value={formData.description_si}
                onChange={(e) => setFormData({ ...formData, description_si: e.target.value })}
                className="w-full rounded-sm border border-[var(--border)] bg-[var(--surface-raised)] p-2 text-xs text-[var(--text-primary)] h-16"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                {isSi ? "මිල (LKR)" : "Price (LKR)"}
              </label>
              <Input
                type="number"
                min="0"
                step="50"
                value={formData.price_lkr}
                onChange={(e) => setFormData({ ...formData, price_lkr: Number(e.target.value) })}
                required
                className="text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                {isSi ? "කාලය (මිනිත්තු)" : "Duration (Mins)"}
              </label>
              <Input
                type="number"
                min="5"
                step="5"
                value={formData.duration_minutes}
                onChange={(e) => setFormData({ ...formData, duration_minutes: Number(e.target.value) })}
                required
                className="text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                {isSi ? "අමතර කාලය (Buffer)" : "Buffer (Mins)"}
              </label>
              <Input
                type="number"
                min="0"
                step="5"
                value={formData.buffer_minutes}
                onChange={(e) => setFormData({ ...formData, buffer_minutes: Number(e.target.value) })}
                className="text-xs"
              />
            </div>
          </div>

          <div className="flex items-center gap-4 pt-2">
            <label className="flex items-center gap-2 text-xs text-[var(--text-primary)] cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_quote_required}
                onChange={(e) => setFormData({ ...formData, is_quote_required: e.target.checked })}
                className="rounded-xs border-[var(--border)] accent-[var(--accent)]"
              />
              {isSi ? "මිල විමසීම මත (Quote Required)" : "Quote Required (Consultation)"}
            </label>

            <label className="flex items-center gap-2 text-xs text-[var(--text-primary)] cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="rounded-xs border-[var(--border)] accent-[var(--accent)]"
              />
              {isSi ? "සක්‍රීයයි (Active)" : "Active"}
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-[var(--border)]">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsDialogOpen(false)}
            >
              {isSi ? "අවලංගු කරන්න" : "Cancel"}
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={isSubmitting}>
              {isSubmitting
                ? isSi ? "සුරකිමින්..." : "Saving..."
                : isSi ? "සුරකින්න" : "Save Service"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
