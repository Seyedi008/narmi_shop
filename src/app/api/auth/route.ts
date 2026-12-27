import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import {
  clearUserSessionCookie,
  getAuthenticatedUser,
  setUserSessionCookie,
} from "@/lib/session";
import { isValidIranPhone, normalizeDigits, validateUsername } from "@/lib/utils";
import {
  checkRateLimit,
  csrfForbiddenResponse,
  getClientIp,
  rateLimitResponse,
  safeServerError,
  verifySameOrigin,
} from "@/lib/security";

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
    const user = await getAuthenticatedUser();
    if (!user) {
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
    if (!verifySameOrigin(req)) {
      return csrfForbiddenResponse();
    }

    const ip = getClientIp(req);
    const body = await req.json();
    const { action, fullName, username, phone, password, identifier } = body;

    if (action === "register") {
      const regRate = checkRateLimit(`auth-reg:${ip}`, 6, 15 * 60 * 1000);
      if (!regRate.allowed) {
        return rateLimitResponse(regRate.retryAfterSec);
      }

      if (!fullName?.trim() || !username || !phone?.trim() || !password) {
        return NextResponse.json(
          { error: "لطفاً تمام فیلدها را تکمیل کنید" },
          { status: 400 }
        );
      }

      if (String(fullName).trim().length > 80) {
        return NextResponse.json(
          { error: "نام و نام خانوادگی نباید بیشتر از ۸۰ کاراکتر باشد" },
          { status: 400 }
        );
      }

      if (String(password).length > 128) {
        return NextResponse.json(
          { error: "رمز عبور بیش از حد طولانی است" },
          { status: 400 }
        );
      }

      const usernameError = validateUsername(String(username));
      if (usernameError) {
        return NextResponse.json({ error: usernameError }, { status: 400 });
      }

      const cleanUsername = String(username).toLowerCase();
      const cleanPhone = normalizeDigits(String(phone).trim());

      if (!isValidIranPhone(cleanPhone)) {
        return NextResponse.json(
          { error: "شماره موبایل باید ۱۱ رقم و با 09 شروع شود" },
          { status: 400 }
        );
      }

      if (String(password).length < 6) {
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
          fullName: String(fullName).trim(),
          username: cleanUsername,
          phone: cleanPhone,
          password: hashPassword(String(password)),
        },
        select: { id: true, fullName: true, username: true, phone: true },
      });

      await setUserSessionCookie(created.id);
      return NextResponse.json({ user: created }, { status: 201 });
    }

    // action === "login"
    const loginRate = checkRateLimit(`auth-login:${ip}`, 12, 15 * 60 * 1000);
    if (!loginRate.allowed) {
      return rateLimitResponse(loginRate.retryAfterSec);
    }

    const loginKey = normalizeDigits(
      String(identifier || username || phone || "").trim()
    ).toLowerCase();

    if (!loginKey || !password || String(password).length > 128) {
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

    if (!user || !verifyPassword(String(password), user.password)) {
      return NextResponse.json(
        { error: "نام کاربری/موبایل یا رمز عبور اشتباه است" },
        { status: 401 }
      );
    }

    await setUserSessionCookie(user.id);

    return NextResponse.json({
      user: {
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        phone: user.phone,
      },
    });
  } catch (error: unknown) {
    return safeServerError(error, "POST /api/auth");
  }
}

// خروج از حساب کاربری
export async function DELETE(req: Request) {
  if (!verifySameOrigin(req)) {
    return csrfForbiddenResponse();
  }
  await clearUserSessionCookie();
  return NextResponse.json({ success: true });
}

// ویرایش اطلاعات حساب کاربری (PATCH)
export async function PATCH(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return csrfForbiddenResponse();
    }

    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { error: "لطفاً ابتدا وارد حساب کاربری شوید" },
        { status: 401 }
      );
    }

    const ip = getClientIp(req);
    const patchRate = checkRateLimit(
      `auth-patch:${user.id}:${ip}`,
      10,
      15 * 60 * 1000
    );
    if (!patchRate.allowed) {
      return rateLimitResponse(patchRate.retryAfterSec);
    }

    const body = await req.json();
    const { fullName, phone, newPassword } = body;

    if (!fullName?.trim() || !phone?.trim() || String(fullName).trim().length > 80) {
      return NextResponse.json(
        { error: "نام معتبر و شماره موبایل الزامی است" },
        { status: 400 }
      );
    }

    const cleanPhone = normalizeDigits(String(phone).trim());
    if (!isValidIranPhone(cleanPhone)) {
      return NextResponse.json(
        { error: "شماره موبایل باید ۱۱ رقم و با 09 شروع شود" },
        { status: 400 }
      );
    }

    const phoneOwner = await prisma.user.findFirst({
      where: { phone: cleanPhone, NOT: { id: user.id } },
    });
    if (phoneOwner) {
      return NextResponse.json(
        { error: "این شماره موبایل برای حساب دیگری ثبت شده است" },
        { status: 409 }
      );
    }

    const dataToUpdate: {
      fullName: string;
      phone: string;
      password?: string;
    } = {
      fullName: String(fullName).trim(),
      phone: cleanPhone,
    };

    if (newPassword && String(newPassword).trim().length > 0) {
      const trimmedNew = String(newPassword).trim();
      if (trimmedNew.length < 6 || trimmedNew.length > 128) {
        return NextResponse.json(
          { error: "رمز عبور جدید باید بین ۶ تا ۱۲۸ کاراکتر باشد" },
          { status: 400 }
        );
      }
      dataToUpdate.password = hashPassword(trimmedNew);
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: dataToUpdate,
      select: { id: true, fullName: true, username: true, phone: true },
    });

    return NextResponse.json({ user: updated });
  } catch (error: unknown) {
    return safeServerError(error, "PATCH /api/auth");
  }
}
