import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { STORE_CONFIG } from "@/data/mockData";
import { isAdminAuthenticated } from "@/lib/session";

export async function GET() {
  try {
    const settings = await prisma.storeSettings.findUnique({
      where: { id: 1 },
    });

    return NextResponse.json(
      settings ?? {
        id: 1,
        freeShippingThreshold: STORE_CONFIG.freeShippingThreshold,
        shippingCost: STORE_CONFIG.shippingCost,
        firstOrderDiscountPct: STORE_CONFIG.firstOrderDiscountPct,
        returnWindowHours: STORE_CONFIG.returnWindowHours,
      }
    );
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

    const updated = await prisma.storeSettings.upsert({
      where: { id: 1 },
      update: {
        freeShippingThreshold,
        shippingCost,
        firstOrderDiscountPct,
        returnWindowHours,
      },
      create: {
        id: 1,
        freeShippingThreshold,
        shippingCost,
        firstOrderDiscountPct,
        returnWindowHours,
      },
    });
    return NextResponse.json(updated);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "خطای سرور";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
