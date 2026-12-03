import "server-only";

import {
  createClient as createSupabaseClient,
  type EmailOtpType,
} from "@supabase/supabase-js";
import { z } from "zod";

import { getAdminContext } from "@/lib/admin";
import type { AuthState } from "@/lib/admin-types";
import { createClient } from "@/lib/supabase/server";

const DEFAULT_OWNER_EMAIL = (
  process.env.ADMIN_EMAIL ?? "oh3032013@gmail.com"
).toLowerCase();

const globalForMfa = globalThis as typeof globalThis & {
  __yaPendingEmailApprovals?: Map<string, number>;
};

function getPendingApprovals() {
  if (!globalForMfa.__yaPendingEmailApprovals) {
    globalForMfa.__yaPendingEmailApprovals = new Map();
  }
  return globalForMfa.__yaPendingEmailApprovals;
}

export function markPendingApproval(email: string) {
  getPendingApprovals().set(email.toLowerCase(), Date.now() + 15 * 60 * 1000);
}

export function hasPendingApproval(email: string) {
  const key = email.toLowerCase();
  const expiresAt = getPendingApprovals().get(key);
  if (!expiresAt) return false;
  if (expiresAt < Date.now()) {
    getPendingApprovals().delete(key);
    return false;
  }
  return true;
}

export function clearPendingApproval(email: string) {
  getPendingApprovals().delete(email.toLowerCase());
}

function createImplicitAuthClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;

  return createSupabaseClient(url, key, {
    auth: {
      flowType: "implicit",
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

export async function checkIsAdminUser(
  supabase: NonNullable<Awaited<ReturnType<typeof createClient>>>,
  userId: string,
  userEmail?: string,
) {
  const { data, error } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  const schemaMissing =
    error?.code === "PGRST205" ||
    error?.code === "42P01" ||
    Boolean(error?.message?.includes("Could not find the table"));

  return (
    Boolean(data) ||
    (schemaMissing && userEmail?.toLowerCase() === DEFAULT_OWNER_EMAIL)
  );
}

export type AuthFlowResponse = AuthState & {
  redirectTo?: string;
};

export async function handleSignIn(input: {
  email: string;
  password: string;
  origin: string;
}): Promise<AuthFlowResponse> {
  const supabase = await createClient();
  if (!supabase) return { error: "not_configured", step: "credentials" };

  const email = input.email.trim();
  const password = input.password;

  if (!email || !password) {
    return { error: "required", step: "credentials", email };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    const msg = error?.message?.toLowerCase() ?? "";
    if (error?.code === "email_not_confirmed" || msg.includes("not confirmed")) {
      return { error: "email_not_confirmed", step: "credentials", email };
    }
    if (
      error?.code === "invalid_credentials" ||
      msg.includes("invalid login credentials")
    ) {
      return { error: "invalid_credentials", step: "credentials", email };
    }
    return {
      error: error?.message || "invalid_credentials",
      step: "credentials",
      email,
    };
  }

  const isAdmin = await checkIsAdminUser(
    supabase,
    data.user.id,
    data.user.email,
  );

  if (!isAdmin) {
    await supabase.auth.signOut();
    return { error: "not_admin", step: "credentials", email };
  }

  const verifiedEmail = data.user.email ?? email;
  const isAlreadyPending = hasPendingApproval(verifiedEmail);

  await supabase.auth.signOut();

  const emailAuthClient = createImplicitAuthClient() ?? supabase;
  const { error: otpError } = await emailAuthClient.auth.signInWithOtp({
    email: verifiedEmail,
    options: {
      shouldCreateUser: false,
      emailRedirectTo: `${input.origin}/admin/auth/callback`,
    },
  });

  if (otpError) {
    const msg = otpError.message?.toLowerCase() ?? "";
    const isRateLimit =
      otpError.code === "over_email_send_rate_limit" ||
      msg.includes("rate limit");

    if (isRateLimit && isAlreadyPending) {
      return {
        error: null,
        step: "verify_email",
        email: verifiedEmail,
        message: `Supabase email rate limit reached, but your previous approval email to ${verifiedEmail} is still active. Enter the 6-digit code from your inbox below.`,
      };
    }

    return {
      error: isRateLimit
        ? "email_rate_limit"
        : otpError.message || "Could not send approval email.",
      step: "credentials",
      email: verifiedEmail,
    };
  }

  markPendingApproval(verifiedEmail);

  return {
    error: null,
    step: "verify_email",
    email: verifiedEmail,
    message: `Approval email sent to ${verifiedEmail}. Click the confirmation link in your inbox or enter the 6-digit code below.`,
  };
}

export async function handleVerifyEmailOtp(input: {
  email: string;
  token: string;
}): Promise<AuthFlowResponse> {
  const supabase = await createClient();
  if (!supabase) return { error: "not_configured", step: "credentials" };

  const email = input.email.trim();
  const token = input.token.trim();

  if (!email || !hasPendingApproval(email)) {
    return {
      error: "Please sign in with your password first.",
      step: "credentials",
      email,
    };
  }

  if (!token) {
    return {
      error: "Enter the verification code sent to your email.",
      step: "verify_email",
      email,
    };
  }

  const { data, error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: "email",
  });

  if (error || !data.user) {
    return {
      error: error?.message || "Invalid or expired verification code.",
      step: "verify_email",
      email,
    };
  }

  const isAdmin = await checkIsAdminUser(
    supabase,
    data.user.id,
    data.user.email,
  );

  if (!isAdmin) {
    await supabase.auth.signOut();
    return { error: "not_admin", step: "credentials", email };
  }

  clearPendingApproval(email);
  return { error: null, redirectTo: "/admin" };
}

export async function handleResendEmailOtp(input: {
  email: string;
  origin: string;
}): Promise<AuthFlowResponse> {
  const supabase = await createClient();
  if (!supabase) return { error: "not_configured", step: "credentials" };

  const email = input.email.trim();
  if (!email || !hasPendingApproval(email)) {
    return {
      error: "Session expired. Please enter your email and password again.",
      step: "credentials",
      email,
    };
  }

  const emailAuthClient = createImplicitAuthClient() ?? supabase;
  const { error } = await emailAuthClient.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: false,
      emailRedirectTo: `${input.origin}/admin/auth/callback`,
    },
  });

  if (error) {
    const msg = error.message?.toLowerCase() ?? "";
    const isRateLimit =
      error.code === "over_email_send_rate_limit" || msg.includes("rate limit");
    return {
      error: isRateLimit
        ? "email_rate_limit"
        : error.message || "Could not resend approval email.",
      step: "verify_email",
      email,
    };
  }

  markPendingApproval(email);
  return {
    error: null,
    step: "verify_email",
    email,
    message: `A new approval email was sent to ${email}.`,
  };
}

export async function handleForgotPassword(input: {
  email: string;
  origin: string;
}): Promise<AuthFlowResponse> {
  const supabase = await createClient();
  if (!supabase) return { error: "not_configured", step: "credentials" };

  const email = input.email.trim();
  const parsed = z.email().safeParse(email);
  if (!parsed.success) {
    return { error: "Enter a valid email address.", email };
  }

  const emailAuthClient = createImplicitAuthClient() ?? supabase;
  const { error } = await emailAuthClient.auth.resetPasswordForEmail(
    parsed.data,
    {
      redirectTo: `${input.origin}/admin/auth/callback?next=/admin/reset-password`,
    },
  );

  if (error) {
    const msg = error.message?.toLowerCase() ?? "";
    const isRateLimit =
      error.code === "over_email_send_rate_limit" || msg.includes("rate limit");
    return {
      error: isRateLimit
        ? "email_rate_limit"
        : error.message || "Could not send password reset email.",
      email: parsed.data,
    };
  }

  return {
    error: null,
    step: "forgot_sent",
    email: parsed.data,
    message: `If an account exists for ${parsed.data}, a password reset email has been sent. Click the link or enter the recovery code below.`,
  };
}

export async function handleVerifyRecoveryOtp(input: {
  email: string;
  token: string;
}): Promise<AuthFlowResponse> {
  const supabase = await createClient();
  if (!supabase) return { error: "not_configured", step: "credentials" };

  const email = input.email.trim();
  const token = input.token.trim();

  if (!email || !token) {
    return {
      error: "Enter the recovery code sent to your email.",
      step: "forgot_sent",
      email,
    };
  }

  const { data, error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: "recovery",
  });

  if (error || !data.user) {
    return {
      error: error?.message || "Invalid or expired recovery code.",
      step: "forgot_sent",
      email,
    };
  }

  const isAdmin = await checkIsAdminUser(
    supabase,
    data.user.id,
    data.user.email,
  );

  if (!isAdmin) {
    await supabase.auth.signOut();
    return { error: "not_admin", step: "credentials", email };
  }

  return { error: null, redirectTo: "/admin/reset-password" };
}

function getSafeAdminNext(rawNext?: string | null, type?: string | null) {
  if (
    rawNext &&
    rawNext.startsWith("/admin") &&
    !rawNext.startsWith("//") &&
    !rawNext.includes("\\")
  ) {
    return rawNext;
  }
  if (type === "recovery") return "/admin/reset-password";
  return "/admin";
}

export async function handleCompleteCallback(input: {
  accessToken?: string;
  refreshToken?: string;
  code?: string;
  tokenHash?: string;
  type?: string;
  next?: string;
}): Promise<
  { ok: true; redirectTo: string } | { ok: false; errorCode: string }
> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, errorCode: "not_configured" };

  let authUser: { id: string; email?: string } | null = null;
  let authErrorMessage = "";

  if (input.accessToken && input.refreshToken) {
    const { data, error } = await supabase.auth.setSession({
      access_token: input.accessToken,
      refresh_token: input.refreshToken,
    });
    authUser = data.user;
    authErrorMessage = error?.message ?? "";
  } else if (input.code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(
      input.code,
    );
    authUser = data.user;
    authErrorMessage = error?.message ?? "";
  } else if (input.tokenHash && input.type) {
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: input.tokenHash,
      type: input.type as EmailOtpType,
    });
    authUser = data.user;
    authErrorMessage = error?.message ?? "";
  }

  if (!authUser) {
    const lower = authErrorMessage.toLowerCase();
    return {
      ok: false,
      errorCode: lower.includes("expired")
        ? "otp_expired"
        : "auth_callback_failed",
    };
  }

  const isAdmin = await checkIsAdminUser(
    supabase,
    authUser.id,
    authUser.email,
  );

  if (!isAdmin) {
    await supabase.auth.signOut();
    return { ok: false, errorCode: "not_admin" };
  }

  if (authUser.email) {
    clearPendingApproval(authUser.email);
  }

  return {
    ok: true,
    redirectTo: getSafeAdminNext(input.next, input.type),
  };
}

export async function handleUpdatePassword(input: {
  password: string;
  confirmPassword: string;
}): Promise<AuthFlowResponse> {
  const { configured, user, isAdmin, supabase } = await getAdminContext();
  if (!configured || !supabase || !user || !isAdmin) {
    return {
      error: "Your reset link has expired. Request a new password reset email.",
    };
  }

  if (input.password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  if (input.password !== input.confirmPassword) {
    return { error: "Passwords do not match." };
  }

  const { error } = await supabase.auth.updateUser({
    password: input.password,
  });

  if (error) {
    return { error: error.message || "Could not update password." };
  }

  return { error: null, redirectTo: "/admin" };
}
