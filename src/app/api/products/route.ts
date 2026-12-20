import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface ModelInput {
  name: string;
  image: string;
}

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      include: {
        category: true,
        images: { orderBy: { order: "asc" } },
        variants: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const formatted = products.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      categorySlug: p.category.slug,
      categoryName: p.category.name,
      shortDesc: p.shortDesc,
      description: p.description,
      material: p.material,
      washCare: p.washCare,
      badge: p.badge ?? undefined,
      rating: p.rating,
      reviewCount: p.reviewCount,
      images: p.images.map((img) => img.url),
      variants: p.variants,
    }));

    return NextResponse.json(formatted);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      title,
      categorySlug,
      price,
      discountAmount,
      shortDesc,
      description,
      material,
      washCare,
      badge,
      models,
      sizes,
      inStock,
      stock,
    } = body;

    const category = await prisma.category.findUnique({
      where: { slug: categorySlug },
    });
    if (!category) {
      return NextResponse.json(
        { error: "دسته‌بندی یافت نشد" },
        { status: 400 }
      );
    }

    const basePrice = Number(price) || 0;
    const discount = Math.max(0, Number(discountAmount) || 0);
    const finalPrice = Math.max(0, basePrice - discount);
    const originalPrice = discount > 0 ? basePrice : null;

    const finalStock = inStock ? Math.max(1, Number(stock) || 1) : 0;

    const selectedSizes: string[] =
      Array.isArray(sizes) && sizes.length > 0 ? sizes : ["فری‌سایز"];

    const validModels: ModelInput[] =
      Array.isArray(models) && models.length > 0
        ? models.map((m: ModelInput, idx: number) => ({
            name: m.name?.trim() || `مدل ${idx + 1}`,
            image: m.image || category.image || "/images/logo.png",
          }))
        : [
            {
              name: "مدل اصلی",
              image: category.image || "/images/logo.png",
            },
          ];

    // ساخت ترکیبات مدل × سایز
    const variantsToCreate = validModels.flatMap((m, mIdx) =>
      selectedSizes.map((sz) => ({
        colorName: m.name,
        colorHex: String(mIdx), // نگهداری اندیس تصویر متناظر با هر مدل
        size: sz,
        price: finalPrice,
        originalPrice,
        stock: finalStock,
      }))
    );

    const slug = `narmi-${Date.now()}`;
    const created = await prisma.product.create({
      data: {
        title: title.trim(),
        slug,
        shortDesc:
          shortDesc?.trim() ||
          "تولید شده از الیاف لطیف و باکیفیت مناسب استفاده روزمره و خواب در منزل.",
        description:
          description?.trim() ||
          "طراحی راحت، آزاد و ضدحساسیت مخصوص نرمی‌شاپ با دوخت بادوام.",
        material: material || "۱۰۰٪ نخ پنبه لطیف",
        washCare: washCare || "شستشو با آب ۳۰ درجه، بدون سفیدکننده",
        badge: badge || null,
        categoryId: category.id,
        images: {
          create: validModels.map((m, idx) => ({
            url: m.image,
            order: idx,
          })),
        },
        variants: {
          create: variantsToCreate,
        },
      },
      include: {
        category: true,
        images: true,
        variants: true,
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
    const {
      id,
      title,
      categorySlug,
      price,
      discountAmount,
      shortDesc,
      description,
      material,
      washCare,
      badge,
      models,
      sizes,
      inStock,
      stock,
    } = body;

    if (!id) {
      return NextResponse.json(
        { error: "شناسه محصول الزامی است" },
        { status: 400 }
      );
    }

    const category = await prisma.category.findUnique({
      where: { slug: categorySlug },
    });
    if (!category) {
      return NextResponse.json(
        { error: "دسته‌بندی یافت نشد" },
        { status: 400 }
      );
    }

    const basePrice = Number(price) || 0;
    const discount = Math.max(0, Number(discountAmount) || 0);
    const finalPrice = Math.max(0, basePrice - discount);
    const originalPrice = discount > 0 ? basePrice : null;
    const finalStock = inStock ? Math.max(1, Number(stock) || 1) : 0;

    const selectedSizes: string[] =
      Array.isArray(sizes) && sizes.length > 0 ? sizes : ["فری‌سایز"];

    const validModels: ModelInput[] =
      Array.isArray(models) && models.length > 0
        ? models.map((m: ModelInput, idx: number) => ({
            name: m.name?.trim() || `مدل ${idx + 1}`,
            image: m.image || category.image || "/images/logo.png",
          }))
        : [
            {
              name: "مدل اصلی",
              image: category.image || "/images/logo.png",
            },
          ];

    await prisma.productImage.deleteMany({ where: { productId: id } });

    const oldVariants = await prisma.productVariant.findMany({
      where: { productId: id },
      select: { id: true },
    });
    const oldVariantIds = oldVariants.map((v) => v.id);
    if (oldVariantIds.length > 0) {
      await prisma.orderItem.deleteMany({
        where: { variantId: { in: oldVariantIds } },
      });
    }
    await prisma.productVariant.deleteMany({ where: { productId: id } });

    const variantsToCreate = validModels.flatMap((m, mIdx) =>
      selectedSizes.map((sz) => ({
        colorName: m.name,
        colorHex: String(mIdx),
        size: sz,
        price: finalPrice,
        originalPrice,
        stock: finalStock,
      }))
    );

    const updated = await prisma.product.update({
      where: { id },
      data: {
        title: title.trim(),
        categoryId: category.id,
        shortDesc: shortDesc?.trim() || "",
        description: description?.trim() || "",
        material: material || "۱۰۰٪ نخ پنبه لطیف",
        washCare: washCare || "شستشو با آب ۳۰ درجه",
        badge: badge || null,
        images: {
          create: validModels.map((m, idx) => ({
            url: m.image,
            order: idx,
          })),
        },
        variants: {
          create: variantsToCreate,
        },
      },
      include: {
        category: true,
        images: true,
        variants: true,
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
        { error: "شناسه محصول الزامی است" },
        { status: 400 }
      );
    }

    const variants = await prisma.productVariant.findMany({
      where: { productId: id },
      select: { id: true },
    });
    const variantIds = variants.map((v) => v.id);

    if (variantIds.length > 0) {
      await prisma.orderItem.deleteMany({
        where: { variantId: { in: variantIds } },
      });
    }

    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}