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

export async function GET() {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
    }

    const items = await prisma.supportTicket.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(items);
  } catch (error: unknown) {
    return safeServerError(error, "GET /api/support");
  }
}

export async function POST(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return csrfForbiddenResponse();
    }

    const ip = getClientIp(req);
    const rate = checkRateLimit(`support-post:${ip}`, 5, 10 * 60 * 1000);
    if (!rate.allowed) {
      return rateLimitResponse(rate.retryAfterSec);
    }

    const body = await req.json();
    const { type, name, phone, rating, message } = body;

    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanMessage = typeof message === "string" ? message.trim() : "";
    if (!cleanName || !cleanMessage) {
      return NextResponse.json(
        { error: "لطفاً نام و متن پیام خود را وارد کنید" },
        { status: 400 }
      );
    }

    if (cleanName.length > 80 || cleanMessage.length > 1500) {
      return NextResponse.json(
        { error: "طول نام یا پیام بیش از حد مجاز است" },
        { status: 400 }
      );
    }

    const created = await prisma.supportTicket.create({
      data: {
        type: type === "feedback" ? "feedback" : "contact",
        name: cleanName,
        phone: typeof phone === "string" && phone.trim() ? phone.trim().slice(0, 20) : null,
        rating: rating ? Math.min(5, Math.max(1, Number(rating))) : null,
        message: cleanMessage,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error: unknown) {
    return safeServerError(error, "POST /api/support");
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
        { error: "شناسه پیام الزامی است" },
        { status: 400 }
      );
    }

    await prisma.supportTicket.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return safeServerError(error, "DELETE /api/support");
  }
}
