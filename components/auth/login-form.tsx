"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { type SupportedLocale } from "@/lib/constants";
import { Button, Input, Card, CardHeader, CardTitle, CardDescription } from "@/components/ui";

interface LoginFormProps {
  locale: SupportedLocale;
}

export function LoginForm({ locale }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok || !data.ok) {
        setError(data.error || "Authentication failed. Please check your credentials.");
      } else {
        router.push(`/${locale}/admin`);
        router.refresh();
      }
    } catch {
      setError("Network or server error during sign-in.");
    } finally {
      setIsLoading(false);
    }
  };

  const isSi = locale === "si";

  return (
    <Card className="w-full max-w-md mx-auto shadow-md">
      <CardHeader>
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[10px] uppercase tracking-[0.25em] text-[var(--accent)] font-semibold">
            {isSi ? "කාර්ය මණ්ඩල ප්‍රවේශය" : "Staff & Operations"}
          </span>
        </div>
        <CardTitle>{isSi ? "ගිණුමට ඇතුල් වන්න" : "Sign In to RUKA"}</CardTitle>
        <CardDescription>
          {isSi
            ? "වෙන්කිරීම් සහ සැලෝන් මෙහෙයුම් කළමනාකරණය සඳහා පිවිසෙන්න."
            : "Authorized staff, barbers, and administrators only."}
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xs border border-rose-800/60 bg-rose-950/40 p-3 text-xs text-rose-300">
            {error}
          </div>
        )}

        <Input
          label={isSi ? "විද්‍යුත් තැපෑල (Email)" : "Email Address"}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="staff@rukabarber.lk"
          required
        />

        <Input
          label={isSi ? "මුරපදය (Password)" : "Password"}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
        />

        <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
          {isSi ? "ඇතුල් වන්න" : "Sign In"}
        </Button>
      </form>
    </Card>
  );
}
