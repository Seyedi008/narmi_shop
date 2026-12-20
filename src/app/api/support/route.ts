import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const items = await prisma.supportTicket.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(items);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { type, name, phone, rating, message } = body;

    if (!name?.trim() || !message?.trim()) {
      return NextResponse.json(
        { error: "لطفاً نام و متن پیام خود را وارد کنید" },
        { status: 400 }
      );
    }

    const created = await prisma.supportTicket.create({
      data: {
        type: type || "contact",
        name: name.trim(),
        phone: phone?.trim() || null,
        rating: rating ? Math.min(5, Math.max(1, Number(rating))) : null,
        message: message.trim(),
      },
    });

    return NextResponse.json(created, { status: 201 });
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
        { error: "شناسه پیام الزامی است" },
        { status: 400 }
      );
    }

    await prisma.supportTicket.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}