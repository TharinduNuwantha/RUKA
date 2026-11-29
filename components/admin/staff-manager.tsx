"use client";

import * as React from "react";
import type { AdminStaffDetails } from "@/server/staff/service";
import type { Service } from "@/server/catalog/service";
import type { SupportedLocale } from "@/lib/constants";
import { Button, Input, Badge, Dialog } from "@/components/ui";

interface Props {
  initialStaff: AdminStaffDetails[];
  services: Service[];
  locale: SupportedLocale;
}

const WEEKDAYS = [
  { day: 0, en: "Sunday", si: "ඉරිදා" },
  { day: 1, en: "Monday", si: "සඳුදා" },
  { day: 2, en: "Tuesday", si: "අඟහරුවාදා" },
  { day: 3, en: "Wednesday", si: "බදාදා" },
  { day: 4, en: "Thursday", si: "බ්‍රහස්පතින්දා" },
  { day: 5, en: "Friday", si: "සිකුරාදා" },
  { day: 6, en: "Saturday", si: "සෙනසුරාදා" },
];

export function StaffManager({ initialStaff, services, locale }: Props) {
  const isSi = locale === "si";

  const [staffList, setStaffList] = React.useState<AdminStaffDetails[]>(initialStaff);
  const [searchQuery, setSearchQuery] = React.useState("");

  // Staff Modal
  const [isStaffDialogOpen, setIsStaffDialogOpen] = React.useState(false);
  const [editingStaff, setEditingStaff] = React.useState<AdminStaffDetails | null>(null);
  const [staffForm, setStaffForm] = React.useState({
    full_name: "",
    nickname: "",
    bio_en: "",
    bio_si: "",
    avatar_url: "",
    is_active: true,
  });

  // Skills Modal
  const [isSkillsDialogOpen, setIsSkillsDialogOpen] = React.useState(false);
  const [skillsStaff, setSkillsStaff] = React.useState<AdminStaffDetails | null>(null);
  const [selectedServiceIds, setSelectedServiceIds] = React.useState<string[]>([]);

  // Schedule Modal
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = React.useState(false);
  const [scheduleStaff, setScheduleStaff] = React.useState<AdminStaffDetails | null>(null);
  const [scheduleForm, setScheduleForm] = React.useState<
    { day_of_week: number; shift_start: string; shift_end: string; is_day_off: boolean }[]
  >([]);

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  // 1. Staff CRUD
  const openCreateStaffDialog = () => {
    setEditingStaff(null);
    setStaffForm({
      full_name: "",
      nickname: "",
      bio_en: "",
      bio_si: "",
      avatar_url: "",
      is_active: true,
    });
    setErrorMessage(null);
    setIsStaffDialogOpen(true);
  };

  const openEditStaffDialog = (member: AdminStaffDetails) => {
    setEditingStaff(member);
    setStaffForm({
      full_name: member.full_name,
      nickname: member.nickname || "",
      bio_en: member.bio_en || "",
      bio_si: member.bio_si || "",
      avatar_url: member.avatar_url || "",
      is_active: member.is_active,
    });
    setErrorMessage(null);
    setIsStaffDialogOpen(true);
  };

  const handleStaffSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const payload = {
        id: editingStaff?.id,
        ...staffForm,
      };

      const res = await fetch("/api/admin/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save staff member");

      if (editingStaff) {
        setStaffList((prev) =>
          prev.map((s) => (s.id === data.staff.id ? { ...s, ...data.staff } : s))
        );
      } else {
        setStaffList((prev) => [
          ...prev,
          { ...data.staff, serviceIds: [], schedules: [] },
        ]);
      }
      setIsStaffDialogOpen(false);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Error saving staff member");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (member: AdminStaffDetails) => {
    const nextStatus = !member.is_active;
    try {
      const res = await fetch("/api/admin/staff", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ staffId: member.id, isActive: nextStatus }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update status");
      }
      setStaffList((prev) =>
        prev.map((s) => (s.id === member.id ? { ...s, is_active: nextStatus } : s))
      );
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Error updating status");
    }
  };

  // 2. Skills Management
  const openSkillsDialog = (member: AdminStaffDetails) => {
    setSkillsStaff(member);
    setSelectedServiceIds([...member.serviceIds]);
    setErrorMessage(null);
    setIsSkillsDialogOpen(true);
  };

  const handleSkillToggle = (serviceId: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(serviceId) ? prev.filter((id) => id !== serviceId) : [...prev, serviceId]
    );
  };

  const handleSkillsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillsStaff) return;
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/admin/staff/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ staffId: skillsStaff.id, serviceIds: selectedServiceIds }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update skills");
      }
      setStaffList((prev) =>
        prev.map((s) => (s.id === skillsStaff.id ? { ...s, serviceIds: selectedServiceIds } : s))
      );
      setIsSkillsDialogOpen(false);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Error updating skills");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 3. Schedule Shifts Management
  const openScheduleDialog = (member: AdminStaffDetails) => {
    setScheduleStaff(member);
    setErrorMessage(null);

    const existingSchedules = member.schedules || [];
    const populated = WEEKDAYS.map((w) => {
      const found = existingSchedules.find((s) => s.day_of_week === w.day);
      return {
        day_of_week: w.day,
        shift_start: found?.shift_start || "09:00:00",
        shift_end: found?.shift_end || "18:00:00",
        is_day_off: found ? found.is_day_off : w.day === 1, // Default Monday off
      };
    });

    setScheduleForm(populated);
    setIsScheduleDialogOpen(true);
  };

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleStaff) return;
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/admin/staff/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ staffId: scheduleStaff.id, schedules: scheduleForm }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save schedule");
      }
      setStaffList((prev) =>
        prev.map((s) =>
          s.id === scheduleStaff.id
            ? {
                ...s,
                schedules: scheduleForm.map((sf, idx) => ({
                  id: `sch-${s.id}-${idx}`,
                  staff_id: s.id,
                  day_of_week: sf.day_of_week,
                  shift_start: sf.shift_start,
                  shift_end: sf.shift_end,
                  is_day_off: sf.is_day_off,
                  created_at: new Date().toISOString(),
                })),
              }
            : s
        )
      );
      setIsScheduleDialogOpen(false);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Error saving schedule");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredStaff = staffList.filter((s) =>
    s.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.nickname && s.nickname.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Control bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
        <Input
          placeholder={isSi ? "නම අනුව බාබර්වරයා සොයන්න..." : "Search staff by name or nickname..."}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-xs text-xs"
        />

        <Button onClick={openCreateStaffDialog} variant="primary" size="sm">
          {isSi ? "+ නව ශිල්පියෙකු එකතු කරන්න" : "+ Add Staff Member"}
        </Button>
      </div>

      {/* Staff Table */}
      <div className="overflow-x-auto rounded-sm border border-[var(--border)] bg-[var(--surface)]">
        <table className="w-full text-left text-xs text-[var(--text-primary)]">
          <thead className="border-b border-[var(--border)] bg-[var(--surface-raised)] uppercase text-[10px] tracking-wider text-[var(--text-muted)]">
            <tr>
              <th className="px-4 py-3">{isSi ? "ශිල්පියා" : "Staff Member"}</th>
              <th className="px-4 py-3">{isSi ? "සුදුසුකම් ලත් සේවා" : "Assigned Skills"}</th>
              <th className="px-4 py-3">{isSi ? "තත්ත්වය" : "Status"}</th>
              <th className="px-4 py-3 text-right">{isSi ? "ක්‍රියාමාර්ග" : "Actions"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {filteredStaff.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-xs text-[var(--text-muted)]">
                  {isSi ? "බාබර් ශිල්පීන් හමු නොවීය" : "No staff members found"}
                </td>
              </tr>
            ) : (
              filteredStaff.map((member) => (
                <tr key={member.id} className="hover:bg-[var(--surface-raised)]/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--accent)]">
                        {member.nickname?.[0] || member.full_name[0]}
                      </div>
                      <div>
                        <div className="font-semibold text-[var(--text-primary)]">
                          {member.full_name}
                        </div>
                        {member.nickname && (
                          <div className="text-[10px] text-[var(--accent)]">
                            &ldquo;{member.nickname}&rdquo;
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[10px]">
                        {member.serviceIds.length} {isSi ? "සේවා" : "Services"}
                      </Badge>
                      <button
                        onClick={() => openSkillsDialog(member)}
                        className="text-xs text-[var(--accent)] hover:underline"
                      >
                        {isSi ? "වෙනස් කරන්න" : "Edit Skills"}
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={member.is_active ? "default" : "outline"} className="text-[10px]">
                      {member.is_active ? (isSi ? "සක්‍රීයයි" : "Active") : (isSi ? "අක්‍රීයයි" : "Inactive")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right space-x-3">
                    <button
                      onClick={() => openScheduleDialog(member)}
                      className="text-xs text-[var(--accent)] hover:underline"
                    >
                      {isSi ? "කාලසටහන" : "Schedule"}
                    </button>
                    <button
                      onClick={() => openEditStaffDialog(member)}
                      className="text-xs text-[var(--text-primary)] hover:underline"
                    >
                      {isSi ? "සංස්කරණය" : "Edit"}
                    </button>
                    <button
                      onClick={() => handleToggleActive(member)}
                      className={`text-xs ${
                        member.is_active ? "text-red-400 hover:text-red-300" : "text-emerald-400 hover:text-emerald-300"
                      } hover:underline`}
                    >
                      {member.is_active ? (isSi ? "අක්‍රීය කරන්න" : "Deactivate") : (isSi ? "සක්‍රීය කරන්න" : "Activate")}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal 1: Staff Details Form */}
      <Dialog
        isOpen={isStaffDialogOpen}
        onClose={() => setIsStaffDialogOpen(false)}
        title={editingStaff ? (isSi ? "ශිල්පියා සංස්කරණය" : "Edit Staff Profile") : (isSi ? "නව ශිල්පියෙකු එකතු කිරීම" : "Add Staff Member")}
        description={isSi ? "ප්‍රසිද්ධ නම සහ ද්විභාෂා විස්තර ඇතුළත් කරන්න." : "Public barber bio and details. Personal contact details are kept strictly private."}
      >
        <form onSubmit={handleStaffSubmit} className="space-y-4">
          {errorMessage && (
            <div className="rounded-sm bg-red-950/50 border border-red-500/50 p-2 text-xs text-red-200">
              {errorMessage}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                {isSi ? "සම්පූර්ණ නම" : "Full Name"}
              </label>
              <Input
                value={staffForm.full_name}
                onChange={(e) => setStaffForm({ ...staffForm, full_name: e.target.value })}
                placeholder="Kasun Perera"
                required
                className="text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                {isSi ? "ප්‍රසිද්ධ නම / Nickname" : "Public Nickname"}
              </label>
              <Input
                value={staffForm.nickname}
                onChange={(e) => setStaffForm({ ...staffForm, nickname: e.target.value })}
                placeholder="Kasun"
                className="text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
              Bio (English)
            </label>
            <textarea
              value={staffForm.bio_en}
              onChange={(e) => setStaffForm({ ...staffForm, bio_en: e.target.value })}
              className="w-full rounded-sm border border-[var(--border)] bg-[var(--surface-raised)] p-2 text-xs text-[var(--text-primary)] h-16"
              placeholder="Master barber with 10 years experience..."
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
              විස්තරය (සිංහල)
            </label>
            <textarea
              value={staffForm.bio_si}
              onChange={(e) => setStaffForm({ ...staffForm, bio_si: e.target.value })}
              className="w-full rounded-sm border border-[var(--border)] bg-[var(--surface-raised)] p-2 text-xs text-[var(--text-primary)] h-16"
              placeholder="වසර 10ක පළපුරුද්ද සහිත ප්‍රධාන බාබර් ශිල්පී..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-[var(--border)]">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsStaffDialogOpen(false)}>
              {isSi ? "අවලංගු කරන්න" : "Cancel"}
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={isSubmitting}>
              {isSubmitting ? (isSi ? "සුරකිමින්..." : "Saving...") : (isSi ? "සුරකින්න" : "Save Profile")}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 2: Manage Skills (Assigned Services) */}
      <Dialog
        isOpen={isSkillsDialogOpen}
        onClose={() => setIsSkillsDialogOpen(false)}
        title={isSi ? "සුදුසුකම් ලත් සේවා වින්‍යාසය" : `Assigned Skills: ${skillsStaff?.nickname || skillsStaff?.full_name}`}
        description={isSi ? "මෙම ශිල්පියාට සිදුකළ හැකි සේවාවන් තෝරන්න." : "Select services this barber is qualified to perform. Unchecked services will not be offered for booking with this barber."}
      >
        <form onSubmit={handleSkillsSubmit} className="space-y-4">
          {errorMessage && (
            <div className="rounded-sm bg-red-950/50 border border-red-500/50 p-2 text-xs text-red-200">
              {errorMessage}
            </div>
          )}

          <div className="max-h-60 overflow-y-auto space-y-2 border border-[var(--border)] rounded-sm p-3 bg-[var(--surface-raised)]/50">
            {services.map((service) => {
              const isChecked = selectedServiceIds.includes(service.id);
              return (
                <label
                  key={service.id}
                  className="flex items-center justify-between p-1.5 rounded hover:bg-[var(--surface-raised)] cursor-pointer text-xs"
                >
                  <span className="text-[var(--text-primary)]">
                    {isSi ? service.name_si : service.name_en}
                  </span>
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => handleSkillToggle(service.id)}
                    className="rounded-xs border-[var(--border)] accent-[var(--accent)]"
                  />
                </label>
              );
            })}
          </div>

          <div className="flex justify-between items-center pt-3 border-t border-[var(--border)]">
            <span className="text-xs text-[var(--text-muted)]">
              {selectedServiceIds.length} {isSi ? "සේවාවන් තෝරාගෙන ඇත" : "skills selected"}
            </span>
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsSkillsDialogOpen(false)}>
                {isSi ? "අවලංගු කරන්න" : "Cancel"}
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={isSubmitting}>
                {isSubmitting ? (isSi ? "සුරකිමින්..." : "Saving...") : (isSi ? "සුරකින්න" : "Save Skills")}
              </Button>
            </div>
          </div>
        </form>
      </Dialog>

      {/* Modal 3: Weekly Shift Schedule */}
      <Dialog
        isOpen={isScheduleDialogOpen}
        onClose={() => setIsScheduleDialogOpen(false)}
        title={isSi ? "සතිපතා වැඩ මුර කාලසටහන" : `Weekly Shifts: ${scheduleStaff?.nickname || scheduleStaff?.full_name}`}
        description={isSi ? "දිනපතා වැඩ මුර ආරම්භක සහ අවසන් වේලාවන් නියම කරන්න." : "Define working shift hours and non-working days. Shift end time must be after shift start."}
      >
        <form onSubmit={handleScheduleSubmit} className="space-y-4">
          {errorMessage && (
            <div className="rounded-sm bg-red-950/50 border border-red-500/50 p-2 text-xs text-red-200">
              {errorMessage}
            </div>
          )}

          <div className="space-y-2">
            {WEEKDAYS.map((w, idx) => {
              const scheduleItem = scheduleForm.find((s) => s.day_of_week === w.day) || {
                day_of_week: w.day,
                shift_start: "09:00:00",
                shift_end: "18:00:00",
                is_day_off: false,
              };

              return (
                <div
                  key={w.day}
                  className="flex items-center justify-between gap-3 p-2 rounded-sm border border-[var(--border)] bg-[var(--surface-raised)]/50 text-xs"
                >
                  <div className="w-24 font-medium text-[var(--text-primary)]">
                    {isSi ? w.si : w.en}
                  </div>

                  <label className="flex items-center gap-1.5 cursor-pointer text-xs text-[var(--text-muted)]">
                    <input
                      type="checkbox"
                      checked={scheduleItem.is_day_off}
                      onChange={(e) => {
                        const updated = [...scheduleForm];
                        updated[idx] = { ...scheduleItem, is_day_off: e.target.checked };
                        setScheduleForm(updated);
                      }}
                      className="rounded-xs border-[var(--border)] accent-[var(--accent)]"
                    />
                    {isSi ? "නිවාඩු" : "Day Off"}
                  </label>

                  {!scheduleItem.is_day_off ? (
                    <div className="flex items-center gap-2">
                      <Input
                        type="time"
                        value={scheduleItem.shift_start.slice(0, 5)}
                        onChange={(e) => {
                          const updated = [...scheduleForm];
                          updated[idx] = { ...scheduleItem, shift_start: `${e.target.value}:00` };
                          setScheduleForm(updated);
                        }}
                        className="w-24 text-xs py-1 h-7"
                        required
                      />
                      <span className="text-[var(--text-muted)]">to</span>
                      <Input
                        type="time"
                        value={scheduleItem.shift_end.slice(0, 5)}
                        onChange={(e) => {
                          const updated = [...scheduleForm];
                          updated[idx] = { ...scheduleItem, shift_end: `${e.target.value}:00` };
                          setScheduleForm(updated);
                        }}
                        className="w-24 text-xs py-1 h-7"
                        required
                      />
                    </div>
                  ) : (
                    <span className="text-xs text-[var(--text-muted)] italic">
                      {isSi ? "සේවය නොකරන දිනයකි" : "Non-working day"}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-[var(--border)]">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsScheduleDialogOpen(false)}>
              {isSi ? "අවලංගු කරන්න" : "Cancel"}
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={isSubmitting}>
              {isSubmitting ? (isSi ? "සුරකිමින්..." : "Saving...") : (isSi ? "සුරකින්න" : "Save Schedule")}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
