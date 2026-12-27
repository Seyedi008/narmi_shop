import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, isAdminAuthenticated } from "@/lib/session";
import {
  checkRateLimit,
  csrfForbiddenResponse,
  getClientIp,
  rateLimitResponse,
  safeServerError,
  sanitizeRelativeOrHttpsUrl,
  verifySameOrigin,
} from "@/lib/security";

// محاسبه و به‌روزرسانی خودکار میانگین امتیاز و تعداد نظرات تاییدشده محصول
async function recalculateProductRating(productId: string) {
  const approved = await prisma.productReview.findMany({
    where: { productId, isApproved: true },
    select: { rating: true },
  });

  const count = approved.length;
  const avg =
    count > 0
      ? Number(
          (approved.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1)
        )
      : 5.0;

  await prisma.product.update({
    where: { id: productId },
    data: { rating: avg, reviewCount: count },
  });
}

// دریافت نظرات (برای سایت فقط تاییدشده‌ها؛ برای ادمین احراز هویت شده همه)
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId");
    const wantAdmin = searchParams.get("admin") === "1";
    const isAdmin = wantAdmin ? await isAdminAuthenticated() : false;

    const reviews = await prisma.productReview.findMany({
      where: {
        ...(productId ? { productId } : {}),
        ...(isAdmin ? {} : { isApproved: true }),
      },
      include: {
        product: { select: { title: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(reviews);
  } catch (error: unknown) {
    return safeServerError(error, "GET /api/reviews");
  }
}

// ثبت نظر جدید توسط کاربر (در انتظار تایید مدیر + تشخیص خریدار واقعی)
export async function POST(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return csrfForbiddenResponse();
    }

    const ip = getClientIp(req);
    const rate = checkRateLimit(`review-post:${ip}`, 6, 10 * 60 * 1000);
    if (!rate.allowed) {
      return rateLimitResponse(rate.retryAfterSec);
    }

    const body = await req.json();
    const { productId, authorName, rating, comment, imageUrl } = body;

    const cleanAuthor = typeof authorName === "string" ? authorName.trim() : "";
    const cleanComment = typeof comment === "string" ? comment.trim() : "";
    if (!productId || !cleanAuthor || !cleanComment) {
      return NextResponse.json(
        { error: "نام و متن نظر الزامی است" },
        { status: 400 }
      );
    }

    if (cleanAuthor.length > 80 || cleanComment.length > 1500) {
      return NextResponse.json(
        { error: "طول نام یا متن نظر بیش از حد مجاز است" },
        { status: 400 }
      );
    }

    const safeImageUrl = imageUrl
      ? sanitizeRelativeOrHttpsUrl(imageUrl)
      : null;

    const safeRating = Math.min(5, Math.max(1, Number(rating) || 5));

    const user = await getAuthenticatedUser();
    let isVerifiedBuyer = false;

    if (user) {
      const addresses = await prisma.address.findMany({
        where: { userId: user.id },
        select: { phone: true },
      });
      const userPhones = Array.from(
        new Set([user.phone, ...addresses.map((a) => a.phone)])
      );

      const purchasedCount = await prisma.orderItem.count({
        where: {
          variant: { productId },
          order: {
            status: { not: "cancelled" },
            OR: [{ userId: user.id }, { phone: { in: userPhones } }],
          },
        },
      });
      isVerifiedBuyer = purchasedCount > 0;
    }

    const created = await prisma.productReview.create({
      data: {
        productId,
        userId: user?.id ?? null,
        authorName: cleanAuthor,
        rating: safeRating,
        comment: cleanComment,
        imageUrl: safeImageUrl,
        isApproved: false,
        isVerifiedBuyer,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error: unknown) {
    return safeServerError(error, "POST /api/reviews");
  }
}

// ویرایش نظر / تایید یا مخفی‌سازی / ثبت پاسخ مدیر / دکمه «مفید بود»
export async function PATCH(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return csrfForbiddenResponse();
    }

    const body = await req.json();
    const { id, authorName, rating, comment, isApproved, adminReply, helpful } =
      body;

    if (!id) {
      return NextResponse.json(
        { error: "شناسه نظر الزامی است" },
        { status: 400 }
      );
    }

    const isAdminFieldUpdate =
      authorName !== undefined ||
      rating !== undefined ||
      comment !== undefined ||
      isApproved !== undefined ||
      adminReply !== undefined;

    if (isAdminFieldUpdate) {
      if (!(await isAdminAuthenticated())) {
        return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
      }
    } else if (helpful) {
      const ip = getClientIp(req);
      const rate = checkRateLimit(
        `review-helpful:${id}:${ip}`,
        3,
        15 * 60 * 1000
      );
      if (!rate.allowed) {
        return rateLimitResponse(rate.retryAfterSec);
      }
    } else {
      return NextResponse.json({ error: "درخواست نامعتبر" }, { status: 400 });
    }

    const updated = await prisma.productReview.update({
      where: { id },
      data: {
        ...(authorName !== undefined
          ? { authorName: String(authorName).trim() }
          : {}),
        ...(rating !== undefined
          ? { rating: Math.min(5, Math.max(1, Number(rating))) }
          : {}),
        ...(comment !== undefined ? { comment: String(comment).trim() } : {}),
        ...(isApproved !== undefined ? { isApproved: Boolean(isApproved) } : {}),
        ...(adminReply !== undefined ? { adminReply } : {}),
        ...(helpful ? { helpfulCount: { increment: 1 } } : {}),
      },
    });

    if (isAdminFieldUpdate) {
      await recalculateProductRating(updated.productId);
    }
    return NextResponse.json(updated);
  } catch (error: unknown) {
    return safeServerError(error, "PATCH /api/reviews");
  }
}

// حذف نظر توسط ادمین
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
        { error: "شناسه نظر الزامی است" },
        { status: 400 }
      );
    }

    const deleted = await prisma.productReview.delete({ where: { id } });
    await recalculateProductRating(deleted.productId);
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return safeServerError(error, "DELETE /api/reviews");
  }
}
