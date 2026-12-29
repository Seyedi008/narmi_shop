import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/session";
import {
  csrfForbiddenResponse,
  safeServerError,
  verifySameOrigin,
} from "@/lib/security";

async function loadFormattedUserCart(userId: string) {
  const rows = await prisma.cartItemDb.findMany({
    where: { userId },
    include: {
      variant: {
        include: {
          product: {
            include: {
              images: { orderBy: { order: "asc" } },
              variants: {
                where: { NOT: { colorHex: "__archived__" } },
                orderBy: [{ colorHex: "asc" }, { id: "asc" }],
              },
            },
          },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  const validItems = [];
  for (const row of rows) {
    const v = row.variant;
    if (!v || v.colorHex === "__archived__" || v.stock <= 0) {
      await prisma.cartItemDb.delete({ where: { id: row.id } }).catch(() => {});
      continue;
    }

    const safeQty = Math.min(v.stock, Math.max(1, row.quantity));
    if (safeQty !== row.quantity) {
      await prisma.cartItemDb
        .update({ where: { id: row.id }, data: { quantity: safeQty } })
        .catch(() => {});
    }

    const uniqueModels = Array.from(
      new Set(v.product.variants.map((pv) => pv.colorName))
    );
    const modelIdx = uniqueModels.indexOf(v.colorName);
    const image =
      (modelIdx >= 0 && v.product.images[modelIdx]?.url) ||
      v.product.images[0]?.url ||
      "/images/logo.png";

    validItems.push({
      productId: v.product.id,
      variantId: v.id,
      title: v.product.title,
      slug: v.product.slug,
      image,
      colorName: v.colorName,
      size: v.size,
      price: v.price,
      quantity: safeQty,
      stock: v.stock,
    });
  }

  return validItems;
}

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ authenticated: false, items: [] });
    }
    const items = await loadFormattedUserCart(user.id);
    return NextResponse.json({ authenticated: true, items });
  } catch (error: unknown) {
    return safeServerError(error, "GET /api/cart");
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

    if (body.action === "sync" && Array.isArray(body.items)) {
      for (const it of body.items) {
        const variantId = String(it.variantId || "");
        const qty = Math.max(1, Math.floor(Number(it.quantity) || 1));
        if (!variantId) continue;

        const variant = await prisma.productVariant.findUnique({
          where: { id: variantId },
        });
        if (!variant || variant.colorHex === "__archived__" || variant.stock <= 0) {
          continue;
        }

        const existing = await prisma.cartItemDb.findUnique({
          where: { userId_variantId: { userId: user.id, variantId } },
        });
        const nextQty = Math.min(
          variant.stock,
          existing ? existing.quantity + qty : qty
        );

        await prisma.cartItemDb.upsert({
          where: { userId_variantId: { userId: user.id, variantId } },
          update: { quantity: nextQty },
          create: { userId: user.id, variantId, quantity: nextQty },
        });
      }

      const items = await loadFormattedUserCart(user.id);
      return NextResponse.json({ items });
    }

    const variantId = String(body.variantId || "");
    const qty = Math.max(1, Math.floor(Number(body.quantity) || 1));
    if (!variantId) {
      return NextResponse.json({ error: "شناسه مدل الزامی است" }, { status: 400 });
    }

    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId },
    });
    if (!variant || variant.colorHex === "__archived__" || variant.stock <= 0) {
      return NextResponse.json(
        { error: "این محصول در حال حاضر ناموجود است" },
        { status: 400 }
      );
    }

    const existing = await prisma.cartItemDb.findUnique({
      where: { userId_variantId: { userId: user.id, variantId } },
    });
    const nextQty = Math.min(
      variant.stock,
      existing ? existing.quantity + qty : qty
    );

    await prisma.cartItemDb.upsert({
      where: { userId_variantId: { userId: user.id, variantId } },
      update: { quantity: nextQty },
      create: { userId: user.id, variantId, quantity: nextQty },
    });

    const items = await loadFormattedUserCart(user.id);
    return NextResponse.json({ items });
  } catch (error: unknown) {
    return safeServerError(error, "POST /api/cart");
  }
}

export async function PATCH(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return csrfForbiddenResponse();
    }
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "غیرمجاز" }, { status: 401 });
    }

    const body = await req.json();
    const variantId = String(body.variantId || "");
    const qty = Math.floor(Number(body.quantity) || 0);

    if (!variantId) {
      return NextResponse.json({ error: "شناسه مدل الزامی است" }, { status: 400 });
    }

    if (qty <= 0) {
      await prisma.cartItemDb.deleteMany({
        where: { userId: user.id, variantId },
      });
    } else {
      const variant = await prisma.productVariant.findUnique({
        where: { id: variantId },
      });
      if (!variant || variant.stock <= 0) {
        await prisma.cartItemDb.deleteMany({
          where: { userId: user.id, variantId },
        });
      } else {
        await prisma.cartItemDb.upsert({
          where: { userId_variantId: { userId: user.id, variantId } },
          update: { quantity: Math.min(variant.stock, qty) },
          create: {
            userId: user.id,
            variantId,
            quantity: Math.min(variant.stock, qty),
          },
        });
      }
    }

    const items = await loadFormattedUserCart(user.id);
    return NextResponse.json({ items });
  } catch (error: unknown) {
    return safeServerError(error, "PATCH /api/cart");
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
    const variantId = searchParams.get("variantId");
    const clear = searchParams.get("clear") === "1";

    if (clear) {
      await prisma.cartItemDb.deleteMany({ where: { userId: user.id } });
    } else if (variantId) {
      await prisma.cartItemDb.deleteMany({
        where: { userId: user.id, variantId },
      });
    }

    const items = await loadFormattedUserCart(user.id);
    return NextResponse.json({ items });
  } catch (error: unknown) {
    return safeServerError(error, "DELETE /api/cart");
  }
}
