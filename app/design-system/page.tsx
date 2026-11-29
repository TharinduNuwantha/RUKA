"use client";

import * as React from "react";
import {
  Button,
  Input,
  PhoneInput,
  Badge,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  Dialog,
  EmptyState,
  Skeleton,
} from "@/components/ui";

export default function ShowcasePage() {
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [phone, setPhone] = React.useState("");

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="mb-8 border-b border-[var(--border)] pb-4">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent)] font-semibold">
          Design System
        </p>
        <h1 className="mt-1 font-heading text-3xl font-semibold text-[var(--text-primary)]">
          RUKA BARBER Brand Tokens &amp; Components
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Semantic tokens, bilingual typography (English + Sinhala), and reusable accessible
          primitives.
        </p>
      </div>

      {/* Typography Preview */}
      <section className="mb-12">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Typography &amp; Locales (English &amp; සිංහල)
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Editorial English</CardTitle>
              <CardDescription>Manrope UI with Playfair Display editorial headings</CardDescription>
            </CardHeader>
            <p className="font-heading text-xl text-[var(--text-primary)]">
              Precision Barbering &amp; Timeless Craft
            </p>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              Classic men&apos;s haircuts, beard grooming, hot towel shaves, and traditional herbal
              head massage in Colombo.
            </p>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-sinhala">සිංහල මාතෘකා සහ විස්තර</CardTitle>
              <CardDescription>Noto Sans Sinhala with authentic typography rules</CardDescription>
            </CardHeader>
            <p className="font-sinhala text-lg font-semibold text-[var(--text-primary)]">
              නිරවද්‍ය කොණ්ඩ කැපීම සහ සම්ප්‍රදායික රැවුල සැකසීම
            </p>
            <p className="font-sinhala mt-2 text-sm text-[var(--text-muted)]">
              කොළඹ පිහිටි අපගේ රූපලාවන්‍යාගාරයේදී උසස් තත්වයේ කොණ්ඩ කැපීම, රැවුල කැපීම සහ සාම්ප්‍රදායික තෙල් සම්බාහන
              සේවාවන්.
            </p>
          </Card>
        </div>
      </section>

      {/* Buttons */}
      <section className="mb-12">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Button Variants
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary">Primary (Book Now)</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="primary" isLoading>
            Loading
          </Button>
          <Button variant="primary" disabled>
            Disabled
          </Button>
        </div>
      </section>

      {/* Badges */}
      <section className="mb-12">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Status Badges
        </h2>
        <div className="flex flex-wrap gap-2">
          <Badge variant="default">Reserved</Badge>
          <Badge variant="success">Completed</Badge>
          <Badge variant="warning">In Progress</Badge>
          <Badge variant="danger">Cancelled</Badge>
          <Badge variant="outline">Guest</Badge>
        </div>
      </section>

      {/* Form Controls */}
      <section className="mb-12">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Form Inputs &amp; Sri Lankan Phone Input
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Input label="Full Name" placeholder="e.g. Kasun Perera" />
          <PhoneInput label="Mobile Number (Normalized +94)" value={phone} onChange={setPhone} />
          <Input label="Email (Optional)" type="email" placeholder="kasun@example.com" />
          <Input
            label="Input with Error"
            error="This field is required for confirmation"
            defaultValue="Invalid value"
          />
        </div>
      </section>

      {/* Dialog & Empty State */}
      <section className="mb-12">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Interactive Primitives
        </h2>
        <div className="flex gap-4">
          <Button onClick={() => setIsDialogOpen(true)} variant="outline">
            Open Confirmation Dialog
          </Button>
        </div>

        <Dialog
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
          title="Confirm Appointment"
          description="Please verify your appointment slot before confirming."
        >
          <p className="text-sm text-[var(--text-muted)]">
            Service: Classic Men&apos;s Haircut (LKR 1,500) <br />
            Date &amp; Time: Tuesday, 10:00 AM (Asia/Colombo)
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setIsDialogOpen(false)}>
              Confirm Booking
            </Button>
          </div>
        </Dialog>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <EmptyState
            title="No Bookings Found"
            description="You currently have no scheduled appointments. Select a service to get started."
            action={<Button size="sm">Browse Services</Button>}
          />
          <Card className="flex flex-col justify-center space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Loading Skeletons
            </h4>
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-8 w-1/3" />
          </Card>
        </div>
      </section>
    </div>
  );
}
