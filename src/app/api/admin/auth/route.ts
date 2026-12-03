import { NextResponse } from "next/server";

import {
  handleCompleteCallback,
  handleForgotPassword,
  handleResendEmailOtp,
  handleSignIn,
  handleUpdatePassword,
  handleVerifyEmailOtp,
  handleVerifyRecoveryOtp,
} from "@/lib/admin-auth-service";

function getRequestOrigin(request: Request) {
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") ?? "https";
  if (host) return `${proto}://${host}`;
  return (
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ).replace(/\/$/, "");
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = String(body.action ?? "");
    const origin = getRequestOrigin(request);

    switch (action) {
      case "signIn": {
        const result = await handleSignIn({
          email: String(body.email ?? ""),
          password: String(body.password ?? ""),
          origin,
        });
        return NextResponse.json(result);
      }

      case "verifyEmailOtp": {
        const result = await handleVerifyEmailOtp({
          email: String(body.email ?? ""),
          token: String(body.token ?? ""),
        });
        return NextResponse.json(result);
      }

      case "resendEmailOtp": {
        const result = await handleResendEmailOtp({
          email: String(body.email ?? ""),
          origin,
        });
        return NextResponse.json(result);
      }

      case "forgotPassword": {
        const result = await handleForgotPassword({
          email: String(body.email ?? ""),
          origin,
        });
        return NextResponse.json(result);
      }

      case "verifyRecoveryOtp": {
        const result = await handleVerifyRecoveryOtp({
          email: String(body.email ?? ""),
          token: String(body.token ?? ""),
        });
        return NextResponse.json(result);
      }

      case "completeCallback": {
        const result = await handleCompleteCallback({
          accessToken:
            typeof body.accessToken === "string" ? body.accessToken : undefined,
          refreshToken:
            typeof body.refreshToken === "string"
              ? body.refreshToken
              : undefined,
          code: typeof body.code === "string" ? body.code : undefined,
          tokenHash:
            typeof body.tokenHash === "string" ? body.tokenHash : undefined,
          type: typeof body.type === "string" ? body.type : undefined,
          next: typeof body.next === "string" ? body.next : undefined,
        });
        return NextResponse.json(result);
      }

      case "updatePassword": {
        const result = await handleUpdatePassword({
          password: String(body.password ?? ""),
          confirmPassword: String(body.confirmPassword ?? ""),
        });
        return NextResponse.json(result);
      }

      default:
        return NextResponse.json(
          { error: "Unknown auth action." },
          { status: 400 },
        );
    }
  } catch {
    return NextResponse.json(
      { error: "Could not process request. Please try again." },
      { status: 500 },
    );
  }
}
