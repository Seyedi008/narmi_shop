import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/session";
import {
  csrfForbiddenResponse,
  safeServerError,
  verifySameOrigin,
} from "@/lib/security";

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ authenticated: false, wishlist: [] });
    }

    const rows = await prisma.wishlistItem.findMany({
      where: { userId: user.id },
      select: { productId: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      authenticated: true,
      wishlist: rows.map((r) => r.productId),
    });
  } catch (error: unknown) {
    return safeServerError(error, "GET /api/wishlist");
  }
}

export async function POST(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return csrfForbiddenResponse();
    }
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "غیرمجاز" }, { status: 401 });
    }

    const body = await req.json();

    if (body.action === "sync" && Array.isArray(body.productIds)) {
      for (const rawId of body.productIds) {
        const productId = String(rawId || "");
        if (!productId) continue;
        const existsProd = await prisma.product.findUnique({
          where: { id: productId },
          select: { id: true },
        });
        if (!existsProd) continue;
        await prisma.wishlistItem.upsert({
          where: { userId_productId: { userId: user.id, productId } },
          update: {},
          create: { userId: user.id, productId },
        });
      }

      const rows = await prisma.wishlistItem.findMany({
        where: { userId: user.id },
        select: { productId: true },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ wishlist: rows.map((r) => r.productId) });
    }

    const productId = String(body.productId || "");
    if (!productId) {
      return NextResponse.json(
        { error: "شناسه محصول الزامی است" },
        { status: 400 }
      );
    }

    const existing = await prisma.wishlistItem.findUnique({
      where: { userId_productId: { userId: user.id, productId } },
    });

    let added = false;
    if (existing) {
      await prisma.wishlistItem.delete({ where: { id: existing.id } });
    } else {
      await prisma.wishlistItem.create({
        data: { userId: user.id, productId },
      });
      added = true;
    }

    const rows = await prisma.wishlistItem.findMany({
      where: { userId: user.id },
      select: { productId: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      added,
      wishlist: rows.map((r) => r.productId),
    });
  } catch (error: unknown) {
    return safeServerError(error, "POST /api/wishlist");
  }
}
