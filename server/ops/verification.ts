/**
 * RUKA BARBER — Operational Deployment & Environment Verification
 * Used by CI/CD pipelines, staging smoke tests, and pre-release gates.
 */

export interface EnvValidationReport {
  targetEnv: "development" | "staging" | "production";
  isReady: boolean;
  issues: Array<{
    severity: "blocker" | "warning";
    variable: string;
    message: string;
  }>;
}

const DEFAULT_SANDBOX_SECRET = "4T0pS3cr3tM3rch4nt";
const DEFAULT_SANDBOX_MERCHANT_ID = "1211111";

/**
 * Validates environment variables according to the deployment target.
 * Guarantees sandbox secrets are never reused in production.
 */
export function validateEnvironmentConfiguration(
  targetEnv: "development" | "staging" | "production" = "production",
  env: Record<string, string | undefined> = process.env
): EnvValidationReport {
  const issues: EnvValidationReport["issues"] = [];

  const requiredVariables = [
    "NEXT_PUBLIC_SITE_URL",
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
    "PAYHERE_MERCHANT_ID",
    "PAYHERE_MERCHANT_SECRET",
  ];

  for (const v of requiredVariables) {
    if (!env[v] || env[v]?.trim() === "") {
      issues.push({
        severity: "blocker",
        variable: v,
        message: `Missing required environment variable for ${targetEnv} deployment.`,
      });
    }
  }

  // Production-specific hardening
  if (targetEnv === "production") {
    const siteUrl = env.NEXT_PUBLIC_SITE_URL || "";
    if (!siteUrl.startsWith("https://")) {
      issues.push({
        severity: "blocker",
        variable: "NEXT_PUBLIC_SITE_URL",
        message: "Production NEXT_PUBLIC_SITE_URL must enforce HTTPS.",
      });
    }

    if (env.PAYHERE_MERCHANT_SECRET === DEFAULT_SANDBOX_SECRET) {
      issues.push({
        severity: "blocker",
        variable: "PAYHERE_MERCHANT_SECRET",
        message: "Production PayHere secret cannot use default sandbox test credentials.",
      });
    }

    if (env.PAYHERE_MERCHANT_ID === DEFAULT_SANDBOX_MERCHANT_ID) {
      issues.push({
        severity: "blocker",
        variable: "PAYHERE_MERCHANT_ID",
        message: "Production PayHere Merchant ID cannot use default sandbox test merchant ID.",
      });
    }

    if (env.PAYHERE_MODE !== "live") {
      issues.push({
        severity: "warning",
        variable: "PAYHERE_MODE",
        message: "PAYHERE_MODE is set to sandbox. Live payments are disabled.",
      });
    }
  }

  return {
    targetEnv,
    isReady: issues.filter((i) => i.severity === "blocker").length === 0,
    issues,
  };
}

/**
 * Checks if the salon platform is currently operating in maintenance mode.
 */
export function isMaintenanceModeActive(
  env: Record<string, string | undefined> = process.env
): boolean {
  return env.MAINTENANCE_MODE === "true" || env.MAINTENANCE_MODE === "1";
}
