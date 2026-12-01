import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdminClient } from "@/server/supabase/admin";

export async function POST(request: Request) {
  try {
    const { email, password } = (await request.json()) as {
      email?: string;
      password?: string;
    };

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      return NextResponse.json({ error: error?.message || "Invalid credentials" }, { status: 401 });
    }

    // Verify the authenticated user has a non-customer staff/admin profile
    const adminSupabase = getSupabaseAdminClient();
    const { data: profileData, error: profileError } = await adminSupabase
      .from("profiles")
      .select("role, display_name")
      .eq("id", data.user.id)
      .maybeSingle();

    const profile = profileData as { role?: string; display_name?: string } | null;

    if (profileError) {
      return NextResponse.json(
        { error: `Failed to verify staff profile: ${profileError.message}` },
        { status: 500 }
      );
    }

    if (!profile || profile.role === "customer") {
      await supabase.auth.signOut();
      return NextResponse.json(
        {
          error:
            "Account authenticated, but no staff/admin role is assigned in public.profiles. Please assign 'owner', 'admin', 'manager', or 'staff' role first.",
        },
        { status: 403 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        user: {
          id: data.user.id,
          email: data.user.email,
          role: profile.role,
          displayName: profile.display_name,
        },
      },
      { status: 200 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
