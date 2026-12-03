import "server-only";

import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";

import { getLocalSession } from "@/lib/local-auth";
import { createClient } from "@/lib/supabase/server";

export type AdminContext = {
  configured: boolean;
  mode: "supabase" | "local";
  user: { id: string; email?: string } | null;
  isAdmin: boolean;
  supabase: SupabaseClient | null;
};

export type AdminAuth =
  | { mode: "supabase"; supabase: SupabaseClient }
  | { mode: "local"; supabase: null };

export async function getAdminContext(): Promise<AdminContext> {
  const supabase = await createClient();

  if (!supabase) {
    const localUser = await getLocalSession();
    return {
      configured: false,
      mode: "local",
      user: localUser,
      isAdmin: Boolean(localUser),
      supabase: null,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      configured: true,
      mode: "supabase",
      user: null,
      isAdmin: false,
      supabase,
    };
  }

  const { data, error } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  const schemaMissing =
    error?.code === "PGRST205" ||
    error?.code === "42P01" ||
    Boolean(error?.message?.includes("Could not find the table"));

  const ownerEmail = (
    process.env.ADMIN_EMAIL ?? "oh3032013@gmail.com"
  ).toLowerCase();

  const isAdmin =
    Boolean(data) ||
    (schemaMissing && user.email?.toLowerCase() === ownerEmail);

  return {
    configured: true,
    mode: "supabase",
    user: { id: user.id, email: user.email },
    isAdmin,
    supabase,
  };
}

export async function requireAdmin(): Promise<AdminAuth> {
  const { configured, mode, user, isAdmin, supabase } = await getAdminContext();

  if (!user) redirect("/admin/login");
  if (!isAdmin) redirect("/admin/login?error=not_admin");

  if (configured && mode === "supabase" && supabase) {
    return { mode: "supabase", supabase };
  }

  return { mode: "local", supabase: null };
}
