import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/session";

export async function GET() {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
    }

    const users = await prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        username: true,
        phone: true,
        createdAt: true,
        _count: {
          select: { addresses: true, orders: true },
        },
        orders: {
          where: { status: { notIn: ["cancelled", "returned"] } },
          select: { total: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formatted = users.map((u) => ({
      id: u.id,
      fullName: u.fullName,
      username: u.username,
      phone: u.phone,
      createdAt: u.createdAt,
      addressCount: u._count.addresses,
      orderCount: u._count.orders,
      totalSpent: u.orders.reduce((s, o) => s + o.total, 0),
    }));

    return NextResponse.json(formatted);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "خطای سرور";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
