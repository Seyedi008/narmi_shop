import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("narmi_admin_session")?.value;
  return NextResponse.json({ authenticated: token === "valid_admin_token" });
}

export async function POST(req: Request) {
  try {
    const { password } = await req.json();
    const correctPassword = process.env.ADMIN_PASSWORD || "NarmiAdmin2026!";

    if (password !== correctPassword) {
      return NextResponse.json(
        { error: "رمز عبور مدیریت صحیح نیست" },
        { status: 401 }
      );
    }

    const cookieStore = await cookies();
    cookieStore.set("narmi_admin_session", "valid_admin_token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // اعتبار ۷ روزه
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "خطا در بررسی ورود" }, { status: 500 });
  }
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete("narmi_admin_session");
  return NextResponse.json({ success: true });
}