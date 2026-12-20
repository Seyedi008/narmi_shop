import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId");
    const isAdmin = searchParams.get("admin") === "1";

    const questions = await prisma.productQuestion.findMany({
      where: {
        ...(productId ? { productId } : {}),
        ...(isAdmin ? {} : { isApproved: true }),
      },
      include: {
        product: { select: { title: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(questions);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { productId, authorName, question } = body;

    if (!productId || !authorName?.trim() || !question?.trim()) {
      return NextResponse.json(
        { error: "نام و متن پرسش الزامی است" },
        { status: 400 }
      );
    }

    const created = await prisma.productQuestion.create({
      data: {
        productId,
        authorName: authorName.trim(),
        question: question.trim(),
        isApproved: true,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, question, answer, isApproved } = body;

    if (!id) {
      return NextResponse.json(
        { error: "شناسه پرسش الزامی است" },
        { status: 400 }
      );
    }

    const updated = await prisma.productQuestion.update({
      where: { id },
      data: {
        ...(question !== undefined ? { question: question.trim() } : {}),
        ...(answer !== undefined ? { answer } : {}),
        ...(isApproved !== undefined ? { isApproved: Boolean(isApproved) } : {}),
      },
    });

    return NextResponse.json(updated);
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
        { error: "شناسه پرسش الزامی است" },
        { status: 400 }
      );
    }

    await prisma.productQuestion.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}