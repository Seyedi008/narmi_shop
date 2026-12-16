import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const settings = await prisma.storeSettings.findUnique({
      where: { id: 1 },
    });
    return NextResponse.json(settings);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const updated = await prisma.storeSettings.upsert({
      where: { id: 1 },
      update: {
        freeShippingThreshold: Number(body.freeShippingThreshold),
        shippingCost: Number(body.shippingCost),
        firstOrderDiscountPct: Number(body.firstOrderDiscountPct),
        returnWindowHours: Number(body.returnWindowHours),
      },
      create: {
        id: 1,
        freeShippingThreshold: Number(body.freeShippingThreshold),
        shippingCost: Number(body.shippingCost),
        firstOrderDiscountPct: Number(body.firstOrderDiscountPct),
        returnWindowHours: Number(body.returnWindowHours),
      },
    });
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}