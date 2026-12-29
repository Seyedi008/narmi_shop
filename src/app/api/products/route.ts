import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/session";
import { slugifyText } from "@/lib/seo";
import {
  csrfForbiddenResponse,
  safeServerError,
  verifySameOrigin,
} from "@/lib/security";

interface ModelInput {
  name: string;
  image: string;
  price?: number;
  discountType?: string;
  discountValue?: number;
  inStock?: boolean;
  stock?: number;
}

function calculatePrices(
  price: number,
  discountType: string,
  discountValue: number
) {
  const basePrice = Math.max(0, Number(price) || 0);
  const val = Math.max(0, Number(discountValue) || 0);

  let discount = 0;
  if (discountType === "percent") {
    const safePct = Math.min(100, val);
    discount = Math.round((basePrice * safePct) / 100);
  } else {
    discount = val;
  }

  const finalPrice = Math.max(0, basePrice - discount);
  const originalPrice = discount > 0 ? basePrice : null;

  return { finalPrice, originalPrice };
}

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      include: {
        category: true,
        images: { orderBy: { order: "asc" } },
        variants: {
          where: { NOT: { colorHex: "__archived__" } },
          orderBy: [{ colorHex: "asc" }, { id: "asc" }],
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formatted = products.map((p) => {
      const sortedVariants = [...p.variants].sort((a, b) => {
        const na = Number(a.colorHex);
        const nb = Number(b.colorHex);
        if (Number.isFinite(na) && Number.isFinite(nb) && na !== nb) {
          return na - nb;
        }
        return 0;
      });
      return {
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
        metaTitle: p.metaTitle ?? undefined,
        metaDescription: p.metaDescription ?? undefined,
        rating: p.rating,
        reviewCount: p.reviewCount,
        images: p.images.map((img) => img.url),
        variants: sortedVariants,
      };
    });

    return NextResponse.json(formatted);
  } catch (error: unknown) {
    return safeServerError(error, "GET /api/products");
  }
}

function buildModelsAndVariants(
  body: Record<string, unknown>,
  fallbackImage: string
) {
  const {
    price,
    discountType,
    discountValue,
    models,
    extraImages,
    sizes,
    inStock,
    stock,
  } = body;

  const selectedSizes: string[] =
    Array.isArray(sizes) && sizes.length > 0
      ? sizes.map((s) => String(s))
      : ["فری‌سایز"];

  const rawModels = Array.isArray(models) && models.length > 0 ? models : null;

  const validModels = rawModels
    ? rawModels.map((raw: ModelInput, idx: number) => {
        const mPrice =
          raw.price !== undefined ? Number(raw.price) : Number(price) || 0;
        const mDiscountType = String(
          raw.discountType || discountType || "amount"
        );
        const mDiscountValue =
          raw.discountValue !== undefined
            ? Number(raw.discountValue)
            : Number(discountValue) || 0;
        const mInStock =
          raw.inStock !== undefined ? Boolean(raw.inStock) : Boolean(inStock);
        const mStock = mInStock
          ? Math.max(1, Number(raw.stock ?? stock) || 1)
          : 0;

        const { finalPrice, originalPrice } = calculatePrices(
          mPrice,
          mDiscountType,
          mDiscountValue
        );

        return {
          name: raw.name?.trim() || `مدل ${idx + 1}`,
          image: raw.image || fallbackImage,
          finalPrice,
          originalPrice,
          stock: mStock,
        };
      })
    : (() => {
        const { finalPrice, originalPrice } = calculatePrices(
          Number(price) || 0,
          String(discountType || "amount"),
          Number(discountValue) || 0
        );
        const finalStock = inStock ? Math.max(1, Number(stock) || 1) : 0;
        return [
          {
            name: "مدل اصلی",
            image: fallbackImage,
            finalPrice,
            originalPrice,
            stock: finalStock,
          },
        ];
      })();

  const extraGalleryUrls: string[] = Array.isArray(extraImages)
    ? extraImages
        .map((u) => String(u || "").trim())
        .filter((u) => u.length > 0)
    : [];

  const allImages = [
    ...validModels.map((m, idx) => ({ url: m.image, order: idx })),
    ...extraGalleryUrls.map((url, idx) => ({
      url,
      order: validModels.length + idx,
    })),
  ];

  const variantsData = validModels.flatMap((m, mIdx) =>
    selectedSizes.map((sz) => ({
      colorName: m.name,
      colorHex: String(mIdx),
      size: sz,
      price: m.finalPrice,
      originalPrice: m.originalPrice,
      stock: m.stock,
    }))
  );

  return { allImages, variantsData };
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
      title,
      slug: rawSlug,
      categorySlug,
      description,
      material,
      washCare,
      badge,
      metaTitle,
      metaDescription,
    } = body;

    if (!title || !String(title).trim()) {
      return NextResponse.json(
        { error: "نام محصول الزامی است" },
        { status: 400 }
      );
    }

    if (!categorySlug || typeof categorySlug !== "string") {
      return NextResponse.json(
        { error: "دسته‌بندی محصول الزامی است" },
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

    const { allImages, variantsData } = buildModelsAndVariants(
      body,
      category.image || "/images/logo.png"
    );

    const cleanDesc =
      description?.trim() || "تولید شده از الیاف لطیف و باکیفیت در نرمی‌شاپ.";

    let slug = slugifyText(String(rawSlug || title), "narmi");
    const existingSlug = await prisma.product.findUnique({ where: { slug } });
    if (existingSlug) {
      slug = `${slug}-${Date.now().toString().slice(-5)}`;
    }

    const created = await prisma.product.create({
      data: {
        title: String(title).trim(),
        slug,
        shortDesc: cleanDesc,
        description: cleanDesc,
        material: material ? String(material).trim() : "",
        washCare: washCare ? String(washCare).trim() : "",
        badge: badge && String(badge).trim() ? String(badge).trim() : null,
        metaTitle:
          metaTitle && String(metaTitle).trim()
            ? String(metaTitle).trim()
            : null,
        metaDescription:
          metaDescription && String(metaDescription).trim()
            ? String(metaDescription).trim()
            : null,
        categoryId: category.id,
        images: {
          create: allImages,
        },
        variants: {
          create: variantsData,
        },
      },
      include: { category: true, images: true, variants: true },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error: unknown) {
    return safeServerError(error, "POST /api/products");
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
    const {
      id,
      title,
      slug: rawSlug,
      categorySlug,
      description,
      material,
      washCare,
      badge,
      metaTitle,
      metaDescription,
    } = body;

    if (!id) {
      return NextResponse.json(
        { error: "شناسه محصول الزامی است" },
        { status: 400 }
      );
    }

    if (!title || !String(title).trim()) {
      return NextResponse.json(
        { error: "نام محصول الزامی است" },
        { status: 400 }
      );
    }

    if (!categorySlug || typeof categorySlug !== "string") {
      return NextResponse.json(
        { error: "دسته‌بندی محصول الزامی است" },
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

    const { allImages, variantsData } = buildModelsAndVariants(
      body,
      category.image || "/images/logo.png"
    );

    let nextSlug: string | undefined;
    if (rawSlug !== undefined && String(rawSlug).trim()) {
      const candidate = slugifyText(String(rawSlug), "narmi");
      const conflict = await prisma.product.findFirst({
        where: { slug: candidate, NOT: { id } },
      });
      if (conflict) {
        return NextResponse.json(
          { error: "این آدرس (Slug) قبلاً برای محصول دیگری ثبت شده است" },
          { status: 409 }
        );
      }
      nextSlug = candidate;
    }

    const cleanDesc =
      description?.trim() || "تولید شده از الیاف لطیف و باکیفیت در نرمی‌شاپ.";

    const updated = await prisma.$transaction(async (tx) => {
      await tx.productImage.deleteMany({ where: { productId: id } });

      const existingVariants = await tx.productVariant.findMany({
        where: { productId: id },
        include: { _count: { select: { orderItems: true } } },
      });

      const usedIds = new Set<string>();

      for (const spec of variantsData) {
        const match = existingVariants.find(
          (ev) =>
            !usedIds.has(ev.id) &&
            ev.colorName === spec.colorName &&
            ev.size === spec.size
        );

        if (match) {
          usedIds.add(match.id);
          await tx.productVariant.update({
            where: { id: match.id },
            data: {
              colorName: spec.colorName,
              colorHex: spec.colorHex,
              size: spec.size,
              price: spec.price,
              originalPrice: spec.originalPrice,
              stock: spec.stock,
            },
          });
        } else {
          await tx.productVariant.create({
            data: {
              productId: id,
              colorName: spec.colorName,
              colorHex: spec.colorHex,
              size: spec.size,
              price: spec.price,
              originalPrice: spec.originalPrice,
              stock: spec.stock,
            },
          });
        }
      }

      for (const ev of existingVariants) {
        if (usedIds.has(ev.id)) continue;
        if (ev._count.orderItems === 0) {
          await tx.productVariant.delete({ where: { id: ev.id } });
        } else {
          await tx.productVariant.update({
            where: { id: ev.id },
            data: { stock: 0, colorHex: "__archived__" },
          });
        }
      }

      return tx.product.update({
        where: { id },
        data: {
          title: String(title).trim(),
          ...(nextSlug ? { slug: nextSlug } : {}),
          categoryId: category.id,
          shortDesc: cleanDesc,
          description: cleanDesc,
          ...(material !== undefined
            ? { material: String(material).trim() }
            : {}),
          ...(washCare !== undefined
            ? { washCare: String(washCare).trim() }
            : {}),
          ...(badge !== undefined
            ? {
                badge:
                  badge && String(badge).trim() ? String(badge).trim() : null,
              }
            : {}),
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
          images: {
            create: allImages,
          },
        },
        include: {
          category: true,
          images: { orderBy: { order: "asc" } },
          variants: {
            where: { NOT: { colorHex: "__archived__" } },
            orderBy: [{ colorHex: "asc" }, { id: "asc" }],
          },
        },
      });
    });

    return NextResponse.json(updated);
  } catch (error: unknown) {
    return safeServerError(error, "PUT /api/products");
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

    if (body?.action === "update_stock") {
      const updates: Array<{ variantId: string; stock: number }> =
        Array.isArray(body.updates)
          ? body.updates
              .filter(
                (u: { variantId?: unknown; stock?: unknown }) =>
                  u && typeof u.variantId === "string"
              )
              .map((u: { variantId: string; stock: unknown }) => ({
                variantId: u.variantId,
                stock: Math.max(0, Math.floor(Number(u.stock) || 0)),
              }))
          : body.variantId
          ? [
              {
                variantId: String(body.variantId),
                stock: Math.max(0, Math.floor(Number(body.stock) || 0)),
              },
            ]
          : [];

      if (updates.length === 0) {
        return NextResponse.json(
          { error: "شناسه مدل/سایز و موجودی الزامی است" },
          { status: 400 }
        );
      }

      await prisma.$transaction(
        updates.map((u) =>
          prisma.productVariant.update({
            where: { id: u.variantId },
            data: { stock: u.stock },
          })
        )
      );

      return NextResponse.json({ success: true, updatedCount: updates.length });
    }

    return NextResponse.json({ error: "عملیات نامعتبر است" }, { status: 400 });
  } catch (error: unknown) {
    return safeServerError(error, "PATCH /api/products");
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
        { error: "شناسه محصول الزامی است" },
        { status: 400 }
      );
    }

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "محصول در دیتابیس یافت نشد" },
        { status: 404 }
      );
    }

    const linkedOrderItems = await prisma.orderItem.count({
      where: {
        variant: { productId: id },
      },
    });

    if (linkedOrderItems > 0 && !force) {
      return NextResponse.json(
        {
          error:
            "این محصول در سفارش‌های ثبت‌شده وجود دارد",
          hasLinkedOrders: true,
          linkedCount: linkedOrderItems,
        },
        { status: 409 }
      );
    }

    await prisma.$transaction(async (tx) => {
      if (linkedOrderItems > 0) {
        await tx.orderItem.deleteMany({
          where: { variant: { productId: id } },
        });
      }
      await tx.cartItemDb.deleteMany({
        where: { variant: { productId: id } },
      });
      await tx.wishlistItem.deleteMany({
        where: { productId: id },
      });
      await tx.productReview.deleteMany({
        where: { productId: id },
      });
      await tx.productQuestion.deleteMany({
        where: { productId: id },
      });
      await tx.productImage.deleteMany({
        where: { productId: id },
      });
      await tx.productVariant.deleteMany({
        where: { productId: id },
      });
      await tx.product.delete({ where: { id } });
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return safeServerError(error, "DELETE /api/products");
  }
}
