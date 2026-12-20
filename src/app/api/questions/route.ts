import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/session";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId");
    const wantAdmin = searchParams.get("admin") === "1";
    const isAdmin = wantAdmin ? await isAdminAuthenticated() : false;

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
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "خطای سرور";
    return NextResponse.json({ error: message }, { status: 500 });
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
        authorName: String(authorName).trim(),
        question: String(question).trim(),
        isApproved: true,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "خطای سرور";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
    }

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
        ...(question !== undefined ? { question: String(question).trim() } : {}),
        ...(answer !== undefined ? { answer } : {}),
        ...(isApproved !== undefined ? { isApproved: Boolean(isApproved) } : {}),
      },
    });

    return NextResponse.json(updated);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "خطای سرور";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
    }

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
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "خطای سرور";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
