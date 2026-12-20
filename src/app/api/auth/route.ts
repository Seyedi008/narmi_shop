import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

const SESSION_COOKIE = "narmi_user_session";

function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string) {
  const [salt, key] = stored.split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

// بررسی کاربر لاگین‌شده
export async function GET() {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get(SESSION_COOKIE)?.value;
    if (!userId) {
      return NextResponse.json({ user: null });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        username: true,
        phone: true,
        createdAt: true,
      },
    });

    if (!user) {
      cookieStore.delete(SESSION_COOKIE);
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ user: null });
  }
}

// ورود (login) یا ثبت‌نام (register)
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, fullName, username, phone, password, identifier } = body;

    if (action === "register") {
      if (
        !fullName?.trim() ||
        !username?.trim() ||
        !phone?.trim() ||
        !password
      ) {
        return NextResponse.json(
          { error: "لطفاً تمام فیلدها را تکمیل کنید" },
          { status: 400 }
        );
      }

      const cleanUsername = username.trim().toLowerCase();
      const cleanPhone = phone.trim();

      if (!/^09\d{9}$/.test(cleanPhone)) {
        return NextResponse.json(
          { error: "شماره موبایل باید ۱۱ رقم و با 09 شروع شود" },
          { status: 400 }
        );
      }

      if (password.length < 6) {
        return NextResponse.json(
          { error: "رمز عبور باید حداقل ۶ کاراکتر باشد" },
          { status: 400 }
        );
      }

      const exists = await prisma.user.findFirst({
        where: {
          OR: [{ username: cleanUsername }, { phone: cleanPhone }],
        },
      });

      if (exists) {
        return NextResponse.json(
          {
            error:
              exists.username === cleanUsername
                ? "این نام کاربری قبلاً ثبت شده است"
                : "این شماره موبایل قبلاً ثبت شده است",
          },
          { status: 409 }
        );
      }

      const created = await prisma.user.create({
        data: {
          fullName: fullName.trim(),
          username: cleanUsername,
          phone: cleanPhone,
          password: hashPassword(password),
        },
        select: { id: true, fullName: true, username: true, phone: true },
      });

      const cookieStore = await cookies();
      cookieStore.set(SESSION_COOKIE, created.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });

      return NextResponse.json({ user: created }, { status: 201 });
    }

    // action === "login"
    const loginKey = (identifier || username || phone || "").trim().toLowerCase();
    if (!loginKey || !password) {
      return NextResponse.json(
        { error: "نام کاربری/موبایل و رمز عبور الزامی است" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ username: loginKey }, { phone: loginKey }],
      },
    });

    if (!user || !verifyPassword(password, user.password)) {
      return NextResponse.json(
        { error: "نام کاربری/موبایل یا رمز عبور اشتباه است" },
        { status: 401 }
      );
    }

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, user.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        phone: user.phone,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "خطا در پردازش درخواست" },
      { status: 500 }
    );
  }
}

// خروج از حساب کاربری
export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  return NextResponse.json({ success: true });
}

// ویرایش اطلاعات حساب کاربری (PATCH)
export async function PATCH(req: Request) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get(SESSION_COOKIE)?.value;
    if (!userId) {
      return NextResponse.json(
        { error: "لطفاً ابتدا وارد حساب کاربری شوید" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { fullName, phone, newPassword } = body;

    if (!fullName?.trim() || !phone?.trim()) {
      return NextResponse.json(
        { error: "نام و شماره موبایل الزامی است" },
        { status: 400 }
      );
    }

    const cleanPhone = phone.trim();
    if (!/^09\d{9}$/.test(cleanPhone)) {
      return NextResponse.json(
        { error: "شماره موبایل باید ۱۱ رقم و با 09 شروع شود" },
        { status: 400 }
      );
    }

    const phoneOwner = await prisma.user.findFirst({
      where: { phone: cleanPhone, NOT: { id: userId } },
    });
    if (phoneOwner) {
      return NextResponse.json(
        { error: "این شماره موبایل برای حساب دیگری ثبت شده است" },
        { status: 409 }
      );
    }

    const dataToUpdate: any = {
      fullName: fullName.trim(),
      phone: cleanPhone,
    };

    if (newPassword && newPassword.trim().length > 0) {
      if (newPassword.trim().length < 6) {
        return NextResponse.json(
          { error: "رمز عبور جدید باید حداقل ۶ کاراکتر باشد" },
          { status: 400 }
        );
      }
      dataToUpdate.password = hashPassword(newPassword.trim());
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: dataToUpdate,
      select: { id: true, fullName: true, username: true, phone: true },
    });

    return NextResponse.json({ user: updated });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "خطا در ویرایش اطلاعات" },
      { status: 500 }
    );
  }
}