import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/session";
import {
  checkRateLimit,
  csrfForbiddenResponse,
  getClientIp,
  rateLimitResponse,
  safeServerError,
  verifySameOrigin,
} from "@/lib/security";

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
    return safeServerError(error, "GET /api/questions");
  }
}

export async function POST(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return csrfForbiddenResponse();
    }

    const ip = getClientIp(req);
    const rate = checkRateLimit(`question-post:${ip}`, 6, 10 * 60 * 1000);
    if (!rate.allowed) {
      return rateLimitResponse(rate.retryAfterSec);
    }

    const body = await req.json();
    const { productId, authorName, question } = body;

    const cleanAuthor = typeof authorName === "string" ? authorName.trim() : "";
    const cleanQuestion = typeof question === "string" ? question.trim() : "";
    if (!productId || !cleanAuthor || !cleanQuestion) {
      return NextResponse.json(
        { error: "نام و متن پرسش الزامی است" },
        { status: 400 }
      );
    }

    if (cleanAuthor.length > 80 || cleanQuestion.length > 500) {
      return NextResponse.json(
        { error: "طول نام یا متن پرسش بیش از حد مجاز است" },
        { status: 400 }
      );
    }

    const created = await prisma.productQuestion.create({
      data: {
        productId,
        authorName: cleanAuthor,
        question: cleanQuestion,
        isApproved: true,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error: unknown) {
    return safeServerError(error, "POST /api/questions");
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
    return safeServerError(error, "PATCH /api/questions");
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

    await prisma.productQuestion.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return safeServerError(error, "DELETE /api/questions");
  }
}
