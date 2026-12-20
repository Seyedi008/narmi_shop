import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const phone = searchParams.get("phone");

    const orders = await prisma.order.findMany({
      where: phone ? { phone } : undefined,
      include: {
        items: {
          include: {
            variant: {
              include: { product: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(orders);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      customerName,
      phone,
      province,
      city,
      address,
      postalCode,
      items,
      subtotal,
      shippingCost,
      discount,
      total,
    } = body;

    const orderNumber = `NR-${Math.floor(100000 + Math.random() * 900000)}`;

    const createdOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          orderNumber,
          customerName,
          phone,
          province,
          city,
          address,
          postalCode: postalCode || null,
          subtotal,
          shippingCost,
          discount,
          total,
          status: "preparing",
          items: {
            create: items.map((item: any) => ({
              variantId: item.variantId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
            })),
          },
        },
      });

      for (const item of items) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }

      return order;
    });

    return NextResponse.json(createdOrder, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, status, trackingCode, userCancel } = body;

    if (!id) {
      return NextResponse.json(
        { error: "شناسه سفارش الزامی است" },
        { status: 400 }
      );
    }

    if (userCancel) {
      const existing = await prisma.order.findUnique({ where: { id } });
      if (!existing) {
        return NextResponse.json({ error: "سفارش یافت نشد" }, { status: 404 });
      }
      if (!["registered", "preparing"].includes(existing.status)) {
        return NextResponse.json(
          { error: "سفارش پس از ارسال دیگر قابل لغو نیست" },
          { status: 400 }
        );
      }

      const cancelled = await prisma.order.update({
        where: { id },
        data: { status: "cancelled" },
      });
      return NextResponse.json(cancelled);
    }

    const updated = await prisma.order.update({
      where: { id },
      data: {
        ...(status !== undefined ? { status } : {}),
        ...(trackingCode !== undefined ? { trackingCode } : {}),
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}