import "server-only";

import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase/server";

export type AdminContext = {
  configured: boolean;
  user: { id: string; email?: string } | null;
  isAdmin: boolean;
  supabase: SupabaseClient | null;
};

export async function getAdminContext(): Promise<AdminContext> {
  const supabase = await createClient();

  if (!supabase) {
    return { configured: false, user: null, isAdmin: false, supabase: null };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { configured: true, user: null, isAdmin: false, supabase };
  }

  const { data } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  return {
    configured: true,
    user: { id: user.id, email: user.email },
    isAdmin: Boolean(data),
    supabase,
  };
}

export async function requireAdmin(): Promise<SupabaseClient> {
  const { configured, user, isAdmin, supabase } = await getAdminContext();

  if (!configured) redirect("/admin/login?error=not_configured");
  if (!user) redirect("/admin/login");
  if (!isAdmin) redirect("/admin/login?error=not_admin");

  return supabase as SupabaseClient;
}
