import { describe, expect, it } from "vitest";
import { getSupabaseAdminClient } from "@/server/supabase/admin";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

describe("Supabase Client Configuration", () => {
  it("throws a descriptive error when admin client is called without service role key", () => {
    const originalKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;

    expect(() => getSupabaseAdminClient()).toThrowError(
      /Missing SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_URL/
    );

    if (originalKey) {
      process.env.SUPABASE_SERVICE_ROLE_KEY = originalKey;
    }
  });

  it("throws when browser client is called in Node server context", () => {
    expect(() => getSupabaseBrowserClient()).toThrowError(
      /getSupabaseBrowserClient should only be invoked in client components \/ browser context/
    );
  });
});
