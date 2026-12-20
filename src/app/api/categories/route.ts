import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/session";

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
    const message = error instanceof Error ? error.message : "خطای سرور";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
    }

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
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "خطای سرور";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
    }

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
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "خطای سرور";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "شناسه دسته‌بندی الزامی است" },
        { status: 400 }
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

    if (linkedOrderItems > 0) {
      return NextResponse.json(
        {
          error:
            "محصولات این دسته‌بندی در سفارش‌های ثبت‌شده وجود دارند و قابل حذف نیستند",
        },
        { status: 400 }
      );
    }

    await prisma.product.deleteMany({
      where: { categoryId: id },
    });

    await prisma.category.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "خطای سرور";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
