import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CATEGORIES, PRODUCTS, STORE_CONFIG } from "@/data/mockData";

export async function GET() {
  try {
    await prisma.storeSettings.upsert({
      where: { id: 1 },
      update: {},
      create: {
        id: 1,
        freeShippingThreshold: STORE_CONFIG.freeShippingThreshold,
        shippingCost: STORE_CONFIG.shippingCost,
        firstOrderDiscountPct: STORE_CONFIG.firstOrderDiscountPct,
        returnWindowHours: STORE_CONFIG.returnWindowHours,
      },
    });

    for (const cat of CATEGORIES) {
      await prisma.category.upsert({
        where: { slug: cat.slug },
        update: {
          name: cat.name,
          description: cat.description,
          image: cat.image,
        },
        create: {
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          image: cat.image,
        },
      });
    }

    for (const prod of PRODUCTS) {
      const dbCat = await prisma.category.findUnique({
        where: { slug: prod.categorySlug },
      });
      if (!dbCat) continue;

      const existing = await prisma.product.findUnique({
        where: { slug: prod.slug },
      });

      if (!existing) {
        await prisma.product.create({
          data: {
            title: prod.title,
            slug: prod.slug,
            shortDesc: prod.shortDesc,
            description: prod.description,
            material: prod.material,
            washCare: prod.washCare,
            badge: prod.badge,
            rating: prod.rating,
            reviewCount: prod.reviewCount,
            categoryId: dbCat.id,
            images: {
              create: prod.images.map((url, idx) => ({
                url,
                order: idx,
              })),
            },
            variants: {
              create: prod.variants.map((v) => ({
                colorName: v.colorName,
                colorHex: v.colorHex,
                size: v.size,
                price: v.price,
                originalPrice: v.originalPrice ?? null,
                stock: v.stock,
              })),
            },
          },
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: "دیتابیس نرمی‌شاپ با موفقیت مقداردهی اولیه شد 🌸",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}