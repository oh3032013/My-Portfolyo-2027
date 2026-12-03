import { NextResponse } from "next/server";

import { saveSettingsAction } from "@/app/admin/actions";
import { getAdminContext } from "@/lib/admin";
import type { AdminSettings } from "@/lib/admin-types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const { user, isAdmin } = await getAdminContext();
  if (!user || !isAdmin) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized." },
      { status: 401 },
    );
  }

  let body: AdminSettings;
  try {
    body = (await request.json()) as AdminSettings;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 },
    );
  }

  const result = await saveSettingsAction(body);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
