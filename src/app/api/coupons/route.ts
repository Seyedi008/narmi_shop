import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, isAdminAuthenticated } from "@/lib/session";
import { validateAndCalculateCoupon } from "@/lib/coupons";
import {
  checkRateLimit,
  csrfForbiddenResponse,
  getClientIp,
  rateLimitResponse,
  safeServerError,
  verifySameOrigin,
} from "@/lib/security";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get("code");

    if (code !== null) {
      const ip = getClientIp(req);
      const rate = checkRateLimit(`coupon-check:${ip}`, 20, 10 * 60 * 1000);
      if (!rate.allowed) {
        return rateLimitResponse(rate.retryAfterSec);
      }

      const subtotal = Math.max(0, Number(searchParams.get("subtotal")) || 0);
      const user = await getAuthenticatedUser();
      const result = await validateAndCalculateCoupon(
        prisma,
        code,
        subtotal,
        user
      );
      return NextResponse.json(result);
    }

    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
    }

    const coupons = await prisma.discountCode.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(coupons);
  } catch (error: unknown) {
    return safeServerError(error, "GET /api/coupons");
  }
}

export async function POST(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return csrfForbiddenResponse();
    }
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
    }

    const body = await req.json();
    const {
      code,
      type,
      value,
      minOrderAmount,
      maxUses,
      firstOrderOnly,
      isActive,
      expiresAt,
    } = body;

    const cleanCode = String(code || "").trim().toUpperCase();
    if (!cleanCode || !/^[A-Z0-9_-]{3,24}$/.test(cleanCode)) {
      return NextResponse.json(
        {
          error:
            "کد تخفیف باید ۳ تا ۲۴ کاراکتر انگلیسی/عدد (بدون فاصله) باشد",
        },
        { status: 400 }
      );
    }

    const numValue = Math.max(0, Number(value) || 0);
    if (numValue <= 0 || (type === "percent" && numValue > 100)) {
      return NextResponse.json(
        { error: "مقدار تخفیف نامعتبر است" },
        { status: 400 }
      );
    }

    const existing = await prisma.discountCode.findUnique({
      where: { code: cleanCode },
    });
    if (existing) {
      return NextResponse.json(
        { error: "این کد تخفیف قبلاً ثبت شده است" },
        { status: 409 }
      );
    }

    const created = await prisma.discountCode.create({
      data: {
        code: cleanCode,
        type: type === "amount" ? "amount" : "percent",
        value: numValue,
        minOrderAmount: Math.max(0, Number(minOrderAmount) || 0),
        maxUses:
          maxUses !== undefined && maxUses !== "" && Number(maxUses) > 0
            ? Math.floor(Number(maxUses))
            : null,
        firstOrderOnly: Boolean(firstOrderOnly),
        isActive: isActive !== undefined ? Boolean(isActive) : true,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error: unknown) {
    return safeServerError(error, "POST /api/coupons");
  }
}

export async function PATCH(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return csrfForbiddenResponse();
    }
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
    }

    const body = await req.json();
    const { id, isActive } = body;
    if (!id) {
      return NextResponse.json(
        { error: "شناسه کد تخفیف الزامی است" },
        { status: 400 }
      );
    }

    const updated = await prisma.discountCode.update({
      where: { id },
      data: {
        ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
      },
    });
    return NextResponse.json(updated);
  } catch (error: unknown) {
    return safeServerError(error, "PATCH /api/coupons");
  }
}

export async function DELETE(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return csrfForbiddenResponse();
    }
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { error: "شناسه کد تخفیف الزامی است" },
        { status: 400 }
      );
    }

    await prisma.discountCode.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return safeServerError(error, "DELETE /api/coupons");
  }
}
