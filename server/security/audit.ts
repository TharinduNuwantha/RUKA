/**
 * RUKA BARBER — Security & Compliance Audit Utilities
 * Provides programmatic checks for secret leakage, HTTP security headers,
 * and role-based access control boundaries.
 */

export interface SecurityAuditResult {
  passed: boolean;
  findings: {
    severity: "critical" | "high" | "medium" | "low";
    area: string;
    message: string;
  }[];
}

const FORBIDDEN_PUBLIC_PATTERNS = [/SECRET/i, /SERVICE_ROLE/i, /PRIVATE_KEY/i, /PASSWORD/i];

/**
 * Ensures no secret or privileged credential is exposed via NEXT_PUBLIC_ environment variables.
 */
export function auditPublicEnvironmentVariables(
  env: Record<string, string | undefined> = process.env
): SecurityAuditResult {
  const findings: SecurityAuditResult["findings"] = [];

  for (const [key, value] of Object.entries(env)) {
    if (key.startsWith("NEXT_PUBLIC_")) {
      if (FORBIDDEN_PUBLIC_PATTERNS.some((pattern) => pattern.test(key))) {
        findings.push({
          severity: "critical",
          area: "Environment Variables",
          message: `Forbidden secret pattern detected in public env var: ${key}`,
        });
      }
      if (value && value.includes("service_role")) {
        findings.push({
          severity: "critical",
          area: "Environment Variables",
          message: `Service role token signature detected inside ${key}`,
        });
      }
    }
  }

  return {
    passed: findings.length === 0,
    findings,
  };
}

/**
 * Verifies required production security headers are configured.
 */
export function validateSecurityHeaders(
  headers: { key: string; value: string }[]
): SecurityAuditResult {
  const findings: SecurityAuditResult["findings"] = [];
  const headerKeys = new Set(headers.map((h) => h.key.toLowerCase()));

  const required = [
    "strict-transport-security",
    "x-frame-options",
    "x-content-type-options",
    "referrer-policy",
    "content-security-policy",
  ];

  for (const req of required) {
    if (!headerKeys.has(req)) {
      findings.push({
        severity: "high",
        area: "HTTP Security Headers",
        message: `Missing required security header: ${req}`,
      });
    }
  }

  const frameOptions = headers.find((h) => h.key.toLowerCase() === "x-frame-options");
  if (frameOptions && !["DENY", "SAMEORIGIN"].includes(frameOptions.value.toUpperCase())) {
    findings.push({
      severity: "medium",
      area: "HTTP Security Headers",
      message: `Weak X-Frame-Options value: ${frameOptions.value}`,
    });
  }

  return {
    passed: findings.filter((f) => f.severity === "critical" || f.severity === "high").length === 0,
    findings,
  };
}
