import { NextResponse } from "next/server";
import {
  clearAdminSessionCookie,
  isAdminAuthenticated,
  setAdminSessionCookie,
} from "@/lib/session";
import {
  checkRateLimit,
  csrfForbiddenResponse,
  getClientIp,
  rateLimitResponse,
  timingSafeEqualStrings,
  verifySameOrigin,
} from "@/lib/security";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return csrfForbiddenResponse();
    }

    const ip = getClientIp(req);
    const rate = checkRateLimit(`admin-login:${ip}`, 8, 15 * 60 * 1000);
    if (!rate.allowed) {
      return rateLimitResponse(rate.retryAfterSec);
    }

    const body = await req.json();
    const password = typeof body?.password === "string" ? body.password : "";
    const correctPassword = process.env.ADMIN_PASSWORD || "NarmiAdmin2026!";

    if (!password || !timingSafeEqualStrings(password, correctPassword)) {
      return NextResponse.json(
        { error: "رمز عبور مدیریت صحیح نیست" },
        { status: 401 }
      );
    }

    await setAdminSessionCookie();
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "خطا در بررسی ورود" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  if (!verifySameOrigin(req)) {
    return csrfForbiddenResponse();
  }
  await clearAdminSessionCookie();
  return NextResponse.json({ success: true });
}
