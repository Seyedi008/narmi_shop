import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDefaultStoreSettings } from "@/lib/store-data";
import { isAdminAuthenticated } from "@/lib/session";

export async function GET() {
  try {
    const settings = await prisma.storeSettings.findUnique({
      where: { id: 1 },
    });

    return NextResponse.json(settings ?? getDefaultStoreSettings());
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
    const defaults = getDefaultStoreSettings();

    const freeShippingThreshold = Math.max(
      0,
      Number(body.freeShippingThreshold) || 0
    );
    const shippingCost = Math.max(0, Number(body.shippingCost) || 0);
    const firstOrderDiscountPct = Math.min(
      100,
      Math.max(0, Number(body.firstOrderDiscountPct) || 0)
    );
    const returnWindowHours = Math.max(
      0,
      Number(body.returnWindowHours) || 0
    );

    const heroBadge =
      typeof body.heroBadge === "string" && body.heroBadge.trim()
        ? body.heroBadge.trim()
        : defaults.heroBadge;
    const heroTitle =
      typeof body.heroTitle === "string" && body.heroTitle.trim()
        ? body.heroTitle.trim()
        : defaults.heroTitle;
    const heroSubtitle =
      typeof body.heroSubtitle === "string" && body.heroSubtitle.trim()
        ? body.heroSubtitle.trim()
        : defaults.heroSubtitle;
    const heroImage =
      typeof body.heroImage === "string" && body.heroImage.trim()
        ? body.heroImage.trim()
        : defaults.heroImage;

    const updated = await prisma.storeSettings.upsert({
      where: { id: 1 },
      update: {
        freeShippingThreshold,
        shippingCost,
        firstOrderDiscountPct,
        returnWindowHours,
        heroBadge,
        heroTitle,
        heroSubtitle,
        heroImage,
      },
      create: {
        id: 1,
        freeShippingThreshold,
        shippingCost,
        firstOrderDiscountPct,
        returnWindowHours,
        heroBadge,
        heroTitle,
        heroSubtitle,
        heroImage,
      },
    });
    return NextResponse.json(updated);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "خطای سرور";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
