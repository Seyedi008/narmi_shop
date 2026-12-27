import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/session";
import { slugifyText } from "@/lib/seo";
import {
  csrfForbiddenResponse,
  safeServerError,
  verifySameOrigin,
} from "@/lib/security";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: { id: "asc" },
    });
    return NextResponse.json(categories);
  } catch (error: unknown) {
    return safeServerError(error, "GET /api/categories");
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
    const { name, slug: rawSlug, metaTitle, metaDescription, description, image } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: "نام دسته‌بندی الزامی است" },
        { status: 400 }
      );
    }

    let slug = slugifyText(String(rawSlug || name), "cat");
    const existingWithSlug = await prisma.category.findUnique({ where: { slug } });
    if (existingWithSlug) {
      slug = `${slug}-${Date.now().toString().slice(-5)}`;
    }

    const created = await prisma.category.create({
      data: {
        name: name.trim(),
        slug,
        metaTitle: metaTitle && String(metaTitle).trim() ? String(metaTitle).trim() : null,
        metaDescription:
          metaDescription && String(metaDescription).trim()
            ? String(metaDescription).trim()
            : null,
        description:
          description?.trim() || `جدیدترین مدل‌های ${name.trim()} در نرمی‌شاپ`,
        image: image || "/images/logo.png",
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error: unknown) {
    return safeServerError(error, "POST /api/categories");
  }
}

export async function PUT(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return csrfForbiddenResponse();
    }
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
    }

    const body = await req.json();
    const { id, name, slug: rawSlug, metaTitle, metaDescription, description, image } = body;

    if (!id || !name || !name.trim()) {
      return NextResponse.json(
        { error: "شناسه و نام دسته‌بندی الزامی است" },
        { status: 400 }
      );
    }

    let nextSlug: string | undefined;
    if (rawSlug !== undefined && String(rawSlug).trim()) {
      const candidate = slugifyText(String(rawSlug), "cat");
      const conflict = await prisma.category.findFirst({
        where: { slug: candidate, NOT: { id } },
      });
      if (conflict) {
        return NextResponse.json(
          { error: "این آدرس (Slug) قبلاً برای دسته‌بندی دیگری ثبت شده است" },
          { status: 409 }
        );
      }
      nextSlug = candidate;
    }

    const updated = await prisma.category.update({
      where: { id },
      data: {
        name: name.trim(),
        ...(nextSlug ? { slug: nextSlug } : {}),
        ...(metaTitle !== undefined
          ? {
              metaTitle: String(metaTitle).trim()
                ? String(metaTitle).trim()
                : null,
            }
          : {}),
        ...(metaDescription !== undefined
          ? {
              metaDescription: String(metaDescription).trim()
                ? String(metaDescription).trim()
                : null,
            }
          : {}),
        description:
          description?.trim() || `جدیدترین مدل‌های ${name.trim()} در نرمی‌شاپ`,
        ...(image ? { image } : {}),
      },
    });

    return NextResponse.json(updated);
  } catch (error: unknown) {
    return safeServerError(error, "PUT /api/categories");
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
    const force = searchParams.get("force") === "1";

    if (!id) {
      return NextResponse.json(
        { error: "شناسه دسته‌بندی الزامی است" },
        { status: 400 }
      );
    }

    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "دسته‌بندی در دیتابیس یافت نشد" },
        { status: 404 }
      );
    }

    const linkedOrderItems = await prisma.orderItem.count({
      where: {
        variant: {
          product: {
            categoryId: id,
          },
        },
      },
    });

    if (linkedOrderItems > 0 && !force) {
      return NextResponse.json(
        {
          error:
            "محصولات این دسته‌بندی در سفارش‌های ثبت‌شده وجود دارند",
          hasLinkedOrders: true,
          linkedCount: linkedOrderItems,
        },
        { status: 409 }
      );
    }

    await prisma.$transaction(async (tx) => {
      if (linkedOrderItems > 0) {
        await tx.orderItem.deleteMany({
          where: { variant: { product: { categoryId: id } } },
        });
      }
      await tx.cartItemDb.deleteMany({
        where: { variant: { product: { categoryId: id } } },
      });
      await tx.wishlistItem.deleteMany({
        where: { product: { categoryId: id } },
      });
      await tx.productReview.deleteMany({
        where: { product: { categoryId: id } },
      });
      await tx.productQuestion.deleteMany({
        where: { product: { categoryId: id } },
      });
      await tx.productImage.deleteMany({
        where: { product: { categoryId: id } },
      });
      await tx.productVariant.deleteMany({
        where: { product: { categoryId: id } },
      });
      await tx.product.deleteMany({
        where: { categoryId: id },
      });
      await tx.category.delete({ where: { id } });
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return safeServerError(error, "DELETE /api/categories");
  }
}
