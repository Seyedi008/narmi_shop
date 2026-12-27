import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/session";
import {
  csrfForbiddenResponse,
  safeServerError,
  verifySameOrigin,
} from "@/lib/security";

export async function GET() {
  try {
    const faqs = await prisma.faq.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json(faqs);
  } catch (error: unknown) {
    return safeServerError(error, "GET /api/faqs");
  }
}

export async function POST(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return csrfForbiddenResponse();
    }
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
    }

    const { question, answer, order } = await req.json();
    if (!question?.trim() || !answer?.trim()) {
      return NextResponse.json(
        { error: "سوال و پاسخ الزامی است" },
        { status: 400 }
      );
    }

    const created = await prisma.faq.create({
      data: {
        question: question.trim(),
        answer: answer.trim(),
        order: Number(order) || 0,
      },
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error: unknown) {
    return safeServerError(error, "POST /api/faqs");
  }
}

export async function PATCH(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return csrfForbiddenResponse();
    }
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
    }

    const { id, question, answer, order } = await req.json();
    if (!id || !question?.trim() || !answer?.trim()) {
      return NextResponse.json(
        { error: "شناسه، سوال و پاسخ الزامی است" },
        { status: 400 }
      );
    }

    const updated = await prisma.faq.update({
      where: { id },
      data: {
        question: question.trim(),
        answer: answer.trim(),
        ...(order !== undefined ? { order: Number(order) || 0 } : {}),
      },
    });
    return NextResponse.json(updated);
  } catch (error: unknown) {
    return safeServerError(error, "PATCH /api/faqs");
  }
}

export async function DELETE(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return csrfForbiddenResponse();
    }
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

    await prisma.faq.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return safeServerError(error, "DELETE /api/faqs");
  }
}
