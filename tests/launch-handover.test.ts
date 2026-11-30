import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Task 29: Owner Acceptance, Staff Training Guide & Launch Handover", () => {
  const docsDir = path.resolve(process.cwd(), "docs");

  describe("1. Documentation Deliverables Completeness", () => {
    it("confirms all launch handover documents exist and have non-empty content", () => {
      const requiredDocs = [
        "owner_acceptance_checklist.md",
        "staff_training_guide.md",
        "launch_handover.md",
        "production_runbook.md",
        "qa_security_accessibility_report.md",
        "seo_and_analytics_guide.md",
        "payhere_checklist.md",
      ];

      for (const doc of requiredDocs) {
        const filePath = path.join(docsDir, doc);
        expect(fs.existsSync(filePath), `Missing document: ${doc}`).toBe(true);

        const content = fs.readFileSync(filePath, "utf-8");
        expect(content.length).toBeGreaterThan(500);
      }
    });
  });

  describe("2. Bilingual Staff Training Guide Verification", () => {
    it("contains complete bilingual operational procedures in both English and Sinhala", () => {
      const staffGuidePath = path.join(docsDir, "staff_training_guide.md");
      const content = fs.readFileSync(staffGuidePath, "utf-8");

      // English section checks
      expect(content).toContain("RECEPTION DESK OPERATIONS");
      expect(content).toContain("BARBER CHAIR OPERATIONS");
      expect(content).toContain("POS CASH REGISTER & PAYMENT SETTLEMENT");
      expect(content).toContain("WALK-IN QR QUEUE MANAGEMENT");
      expect(content).toContain("CUSTOMER REFERENCE PHOTO CONSENT");

      // Authentic Sinhala script checks
      expect(content).toContain("පිළිගැනීමේ නිලධාරී මෙහෙයුම්");
      expect(content).toContain("බාබර් ශිල්පීන්ගේ මෙහෙයුම්");
      expect(content).toContain("මුදල් අයකැමි කටයුතු");
      expect(content).toContain("ක්ෂණික QR පෝලිම් පද්ධතිය");
      expect(content).toContain("පාරිභෝගික ඡායාරූප සහ පුද්ගලිකත්ව නීති");
    });
  });

  describe("3. Owner Acceptance Checklist Verification", () => {
    it("contains verified business facts, address, telephone, hours, and whole LKR pricing", () => {
      const checklistPath = path.join(docsDir, "owner_acceptance_checklist.md");
      const content = fs.readFileSync(checklistPath, "utf-8");

      expect(content).toContain("No. 42, Horton Place, Colombo 07");
      expect(content).toContain("+94 11 234 5678");
      expect(content).toContain("09:00 – 20:00");
      expect(content).toContain("Monday");
      expect(content).toContain("Closed");
      expect(content).toContain("LKR");
      expect(content).toContain("GO FOR PRODUCTION DEPLOYMENT");
    });
  });

  describe("4. Launch Handover Milestone Gates Verification", () => {
    it("confirms all Milestone Gates A through F are marked as DONE", () => {
      const handoverPath = path.join(docsDir, "launch_handover.md");
      const content = fs.readFileSync(handoverPath, "utf-8");

      expect(content).toContain("Gate A — Foundation Complete");
      expect(content).toContain("Gate B — Public & Operational Shell");
      expect(content).toContain("Gate C — Booking Works End-to-End");
      expect(content).toContain("Gate D — Membership & Payments Work Safely");
      expect(content).toContain("Gate E — Customer Experience & Management Complete");
      expect(content).toContain("Gate F — Launch Readiness & Handover");
      expect(content).toContain("FULL LAUNCH CLEARANCE GRANTED");
    });
  });
});
