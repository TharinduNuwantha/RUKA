import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/health/route";

describe("GET /api/health", () => {
  it("returns ok status and Sri Lankan operational defaults", async () => {
    const response = await GET();
    expect(response.status).toBe(200);

    const body = (await response.json()) as {
      ok: boolean;
      service: string;
      timezone: string;
      currency: string;
      timestamp: string;
    };

    expect(body.ok).toBe(true);
    expect(body.service).toBe("ruka-barber");
    expect(body.timezone).toBe("Asia/Colombo");
    expect(body.currency).toBe("LKR");
    expect(Number.isNaN(Date.parse(body.timestamp))).toBe(false);
  });
});
