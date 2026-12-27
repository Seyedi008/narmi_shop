import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/session";
import {
  isValidIranPhone,
  isValidPostalCode,
  normalizeDigits,
} from "@/lib/utils";
import {
  csrfForbiddenResponse,
  safeServerError,
  verifySameOrigin,
} from "@/lib/security";

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return NextResponse.json([], { status: 401 });

    const addresses = await prisma.address.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    });
    return NextResponse.json(addresses);
  } catch (error: unknown) {
    return safeServerError(error, "GET /api/addresses");
  }
}

export async function POST(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return csrfForbiddenResponse();
    }
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { error: "لطفاً وارد حساب کاربری شوید" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const {
      title,
      receiverName,
      phone,
      province,
      city,
      postalCode,
      fullAddress,
      isDefault,
    } = body;

    if (
      !title?.trim() ||
      !receiverName?.trim() ||
      !phone?.trim() ||
      !province?.trim() ||
      !city?.trim() ||
      !postalCode?.trim() ||
      !fullAddress?.trim()
    ) {
      return NextResponse.json(
        { error: "لطفاً تمام فیلدهای ضروری آدرس از جمله کد پستی را تکمیل کنید" },
        { status: 400 }
      );
    }

    const cleanPhone = normalizeDigits(String(phone).trim());
    if (!isValidIranPhone(cleanPhone)) {
      return NextResponse.json(
        { error: "شماره تماس تحویل‌گیرنده باید ۱۱ رقم و با 09 شروع شود" },
        { status: 400 }
      );
    }

    const cleanPostalCode = normalizeDigits(String(postalCode).trim());
    if (!isValidPostalCode(cleanPostalCode)) {
      return NextResponse.json(
        { error: "کد پستی باید دقیقاً ۱۰ رقم عددی باشد" },
        { status: 400 }
      );
    }

    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId: user.id },
        data: { isDefault: false },
      });
    }

    const created = await prisma.address.create({
      data: {
        userId: user.id,
        title: String(title).trim(),
        receiverName: String(receiverName).trim(),
        phone: cleanPhone,
        province: String(province).trim(),
        city: String(city).trim(),
        postalCode: cleanPostalCode,
        fullAddress: String(fullAddress).trim(),
        isDefault: Boolean(isDefault),
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error: unknown) {
    return safeServerError(error, "POST /api/addresses");
  }
}

export async function DELETE(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return csrfForbiddenResponse();
    }
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "غیرمجاز" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { error: "شناسه آدرس الزامی است" },
        { status: 400 }
      );
    }

    await prisma.address.deleteMany({ where: { id, userId: user.id } });
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return safeServerError(error, "DELETE /api/addresses");
  }
}
