import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { GET } from "@/app/api/health/route";
import {
  validateEnvironmentConfiguration,
  isMaintenanceModeActive,
} from "@/server/ops/verification";

describe("Task 28: Staging, Production Deployment & Operations Runbook", () => {
  describe("1. System Health Check Endpoint (/api/health)", () => {
    it("returns 200 with operational metrics and Sri Lankan defaults without leaking secrets", async () => {
      const response = await GET();
      expect(response.status).toBe(200);

      const data = await response.json();
      expect(data.ok).toBe(true);
      expect(data.service).toBe("ruka-barber");
      expect(data.status).toBe("healthy");
      expect(data.timezone).toBe("Asia/Colombo");
      expect(data.currency).toBe("LKR");
      expect(data.version).toBe("0.1.0");
      expect(data.subsystems).toBeDefined();
      expect(data.subsystems.payments.currency).toBe("LKR");

      // Verify no secrets leaked in healthcheck payload
      const jsonStr = JSON.stringify(data);
      expect(jsonStr).not.toContain("SECRET");
      expect(jsonStr).not.toContain("SERVICE_ROLE");
      expect(jsonStr).not.toContain("postgres://");
    });
  });

  describe("2. Environment Variable Validation & Production Release Gate", () => {
    it("blocks deployment if required variables are missing", () => {
      const report = validateEnvironmentConfiguration("production", {});
      expect(report.isReady).toBe(false);
      expect(report.issues.length).toBeGreaterThanOrEqual(5);

      const blockerVars = report.issues
        .filter((i) => i.severity === "blocker")
        .map((i) => i.variable);
      expect(blockerVars).toContain("NEXT_PUBLIC_SITE_URL");
      expect(blockerVars).toContain("NEXT_PUBLIC_SUPABASE_URL");
      expect(blockerVars).toContain("SUPABASE_SERVICE_ROLE_KEY");
      expect(blockerVars).toContain("PAYHERE_MERCHANT_SECRET");
    });

    it("rejects production deployment if default sandbox credentials are reused", () => {
      const report = validateEnvironmentConfiguration("production", {
        NEXT_PUBLIC_SITE_URL: "https://rukabarber.lk",
        NEXT_PUBLIC_SUPABASE_URL: "https://prod.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "prod-anon-key",
        SUPABASE_SERVICE_ROLE_KEY: "prod-service-role-key",
        PAYHERE_MERCHANT_ID: "1211111", // Default sandbox ID
        PAYHERE_MERCHANT_SECRET: "4T0pS3cr3tM3rch4nt", // Default sandbox secret
      });

      expect(report.isReady).toBe(false);
      const secretIssue = report.issues.find((i) => i.variable === "PAYHERE_MERCHANT_SECRET");
      expect(secretIssue?.severity).toBe("blocker");
    });

    it("passes production deployment when valid, non-sandbox credentials are supplied", () => {
      const report = validateEnvironmentConfiguration("production", {
        NEXT_PUBLIC_SITE_URL: "https://rukabarber.lk",
        NEXT_PUBLIC_SUPABASE_URL: "https://prod.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "prod-anon-key",
        SUPABASE_SERVICE_ROLE_KEY: "prod-service-role-key",
        PAYHERE_MERCHANT_ID: "219999",
        PAYHERE_MERCHANT_SECRET: "live-merchant-secret-production-hash",
        PAYHERE_MODE: "live",
      });

      expect(report.isReady).toBe(true);
      expect(report.issues.filter((i) => i.severity === "blocker")).toHaveLength(0);
    });
  });

  describe("3. Emergency Maintenance Mode", () => {
    it("detects maintenance mode state correctly", () => {
      expect(isMaintenanceModeActive({ MAINTENANCE_MODE: "false" })).toBe(false);
      expect(isMaintenanceModeActive({ MAINTENANCE_MODE: "true" })).toBe(true);
      expect(isMaintenanceModeActive({ MAINTENANCE_MODE: "1" })).toBe(true);
      expect(isMaintenanceModeActive({})).toBe(false);
    });
  });

  describe("4. Database Migrations Sequential Integrity", () => {
    it("confirms all 9 database migrations exist in strictly sequential timestamp order", () => {
      const migrationsDir = path.resolve(process.cwd(), "supabase/migrations");
      const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith(".sql"));

      expect(files.length).toBe(9);

      // Verify strict alphabetical/timestamp sort matches sequential numbering
      const sorted = [...files].sort();
      expect(files).toEqual(sorted);

      expect(files[0]).toContain("000001_core_schema");
      expect(files[1]).toContain("000002_bookings_schema");
      expect(files[2]).toContain("000003_notifications_schema");
      expect(files[3]).toContain("000004_membership_schema");
      expect(files[4]).toContain("000005_payments_schema");
      expect(files[5]).toContain("000006_pos_and_refunds_schema");
      expect(files[6]).toContain("000007_walkin_queue_schema");
      expect(files[7]).toContain("000008_style_profiles_schema");
      expect(files[8]).toContain("000009_cms_gallery_promotions_reviews_schema");
    });
  });
});
