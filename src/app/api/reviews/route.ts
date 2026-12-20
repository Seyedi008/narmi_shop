import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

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

// دریافت نظرات (برای سایت فقط تاییدشده‌ها؛ برای ادمین همه)
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId");
    const isAdmin = searchParams.get("admin") === "1";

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
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// ثبت نظر جدید توسط کاربر
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { productId, authorName, rating, comment, imageUrl } = body;

    if (!productId || !authorName?.trim() || !comment?.trim()) {
      return NextResponse.json(
        { error: "نام و متن نظر الزامی است" },
        { status: 400 }
      );
    }

    const safeRating = Math.min(5, Math.max(1, Number(rating) || 5));

    const created = await prisma.productReview.create({
      data: {
        productId,
        authorName: authorName.trim(),
        rating: safeRating,
        comment: comment.trim(),
        imageUrl: imageUrl || null,
        isApproved: true,
      },
    });

    await recalculateProductRating(productId);
    return NextResponse.json(created, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// ویرایش نظر / تایید یا مخفی‌سازی / ثبت پاسخ مدیر / دکمه «مفید بود»
export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, authorName, rating, comment, isApproved, adminReply, helpful } =
      body;

    if (!id) {
      return NextResponse.json(
        { error: "شناسه نظر الزامی است" },
        { status: 400 }
      );
    }

    const updated = await prisma.productReview.update({
      where: { id },
      data: {
        ...(authorName !== undefined ? { authorName: authorName.trim() } : {}),
        ...(rating !== undefined
          ? { rating: Math.min(5, Math.max(1, Number(rating))) }
          : {}),
        ...(comment !== undefined ? { comment: comment.trim() } : {}),
        ...(isApproved !== undefined ? { isApproved: Boolean(isApproved) } : {}),
        ...(adminReply !== undefined ? { adminReply } : {}),
        ...(helpful ? { helpfulCount: { increment: 1 } } : {}),
      },
    });

    await recalculateProductRating(updated.productId);
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// حذف نظر توسط ادمین
export async function DELETE(req: Request) {
  try {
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
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}