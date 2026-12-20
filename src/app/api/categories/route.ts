import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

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
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, description, image } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: "نام دسته‌بندی الزامی است" },
        { status: 400 }
      );
    }

    const slug = `cat-${Date.now()}`;
    const created = await prisma.category.create({
      data: {
        name: name.trim(),
        slug,
        description:
          description?.trim() || `جدیدترین مدل‌های ${name.trim()} در نرمی‌شاپ`,
        image: image || "/images/logo.png",
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, name, description, image } = body;

    if (!id || !name || !name.trim()) {
      return NextResponse.json(
        { error: "شناسه و نام دسته‌بندی الزامی است" },
        { status: 400 }
      );
    }

    const updated = await prisma.category.update({
      where: { id },
      data: {
        name: name.trim(),
        description:
          description?.trim() || `جدیدترین مدل‌های ${name.trim()} در نرمی‌شاپ`,
        ...(image ? { image } : {}),
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "شناسه دسته‌بندی الزامی است" },
        { status: 400 }
      );
    }

    // پیدا کردن تمام محصولات این دسته‌بندی برای حذف ایمن (پاک کردن آیتم‌های سفارش مرتبط)
    const products = await prisma.product.findMany({
      where: { categoryId: id },
      select: { id: true },
    });
    const productIds = products.map((p) => p.id);

    if (productIds.length > 0) {
      const variants = await prisma.productVariant.findMany({
        where: { productId: { in: productIds } },
        select: { id: true },
      });
      const variantIds = variants.map((v) => v.id);

      if (variantIds.length > 0) {
        await prisma.orderItem.deleteMany({
          where: { variantId: { in: variantIds } },
        });
      }

      await prisma.product.deleteMany({
        where: { id: { in: productIds } },
      });
    }

    await prisma.category.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}