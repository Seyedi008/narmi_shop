import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/session";
import { slugifyText } from "@/lib/seo";
import {
  parseCampaignButtons,
  parsePollOptions,
  parseStringArray,
} from "@/lib/home-types";
import {
  checkRateLimit,
  csrfForbiddenResponse,
  getClientIp,
  rateLimitResponse,
  safeServerError,
  sanitizeRelativeOrHttpsUrl,
  verifySameOrigin,
} from "@/lib/security";

export async function GET(req: Request) {
  try {
    const isAdmin = await isAdminAuthenticated();
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");

    if (slug) {
      const decoded = decodeURIComponent(slug);
      const page = await prisma.campaignPage.findFirst({
        where: {
          slug: decoded,
          ...(isAdmin ? {} : { isActive: true }),
        },
      });
      if (!page) {
        return NextResponse.json({ error: "صفحه یافت نشد" }, { status: 404 });
      }
      return NextResponse.json(page);
    }

    const pages = await prisma.campaignPage.findMany({
      where: isAdmin ? undefined : { isActive: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(pages);
  } catch (error: unknown) {
    return safeServerError(error, "GET /api/pages");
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

    const body = await req.json();
    const {
      title,
      slug: rawSlug,
      badge,
      coverImage,
      content,
      highlights,
      buttons,
      pollQuestion,
      pollOptions,
      isActive,
      metaTitle,
      metaDescription,
    } = body;

    if (!title || !String(title).trim() || !content || !String(content).trim()) {
      return NextResponse.json(
        { error: "عنوان و متن اصلی صفحه الزامی است" },
        { status: 400 }
      );
    }

    let slug = slugifyText(String(rawSlug || title), "page");
    const existing = await prisma.campaignPage.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-5)}`;
    }

    const cleanHighlights = Array.isArray(highlights)
      ? highlights.map((h: unknown) => String(h).trim()).filter(Boolean)
      : parseStringArray(typeof highlights === "string" ? highlights : "[]");

    const cleanButtons = Array.isArray(buttons)
      ? parseCampaignButtons(JSON.stringify(buttons))
      : parseCampaignButtons(typeof buttons === "string" ? buttons : "[]");

    const cleanPollOptions = Array.isArray(pollOptions)
      ? pollOptions
          .map((o: unknown, idx: number) => {
            if (typeof o === "string") {
              return { id: `opt-${idx + 1}`, label: o.trim(), votes: 0 };
            }
            const obj = o as { id?: string; label?: string; votes?: number };
            return {
              id: String(obj?.id || `opt-${idx + 1}`),
              label: String(obj?.label || "").trim(),
              votes: Math.max(0, Number(obj?.votes) || 0),
            };
          })
          .filter((o) => o.label)
      : parsePollOptions(typeof pollOptions === "string" ? pollOptions : "[]");

    const created = await prisma.campaignPage.create({
      data: {
        slug,
        title: String(title).trim(),
        badge: badge && String(badge).trim() ? String(badge).trim() : null,
        coverImage: coverImage ? sanitizeRelativeOrHttpsUrl(coverImage) : null,
        content: String(content).trim(),
        highlights: JSON.stringify(cleanHighlights),
        buttons: JSON.stringify(cleanButtons),
        pollQuestion:
          pollQuestion && String(pollQuestion).trim()
            ? String(pollQuestion).trim()
            : null,
        pollOptions: JSON.stringify(cleanPollOptions),
        isActive: isActive !== undefined ? Boolean(isActive) : true,
        metaTitle:
          metaTitle && String(metaTitle).trim()
            ? String(metaTitle).trim()
            : null,
        metaDescription:
          metaDescription && String(metaDescription).trim()
            ? String(metaDescription).trim()
            : null,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error: unknown) {
    return safeServerError(error, "POST /api/pages");
  }
}

export async function PATCH(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return csrfForbiddenResponse();
    }
    const body = await req.json();

    // ثبت رای کاربر در نظرسنجی صفحه اختصاصی
    if (body.action === "vote") {
      const ip = getClientIp(req);
      const rate = checkRateLimit(
        `poll-vote:${String(body.pageId || "")}:${ip}`,
        5,
        15 * 60 * 1000
      );
      if (!rate.allowed) {
        return rateLimitResponse(rate.retryAfterSec);
      }

      const { pageId, optionId } = body;
      if (!pageId || !optionId) {
        return NextResponse.json(
          { error: "شناسه صفحه و گزینه نظرسنجی الزامی است" },
          { status: 400 }
        );
      }

      const updatedOptions = await prisma.$transaction(async (tx) => {
        const page = await tx.campaignPage.findUnique({ where: { id: pageId } });
        if (!page || !page.isActive) {
          throw new Error("صفحه یافت نشد یا غیرفعال است");
        }
        const options = parsePollOptions(page.pollOptions);
        const found = options.find((o) => o.id === optionId);
        if (!found) {
          throw new Error("گزینه انتخاب‌شده معتبر نیست");
        }
        const nextOptions = options.map((o) =>
          o.id === optionId ? { ...o, votes: o.votes + 1 } : o
        );
        await tx.campaignPage.update({
          where: { id: pageId },
          data: { pollOptions: JSON.stringify(nextOptions) },
        });
        return nextOptions;
      });

      return NextResponse.json({ pollOptions: updatedOptions });
    }

    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
    }

    const {
      id,
      title,
      slug: rawSlug,
      badge,
      coverImage,
      content,
      highlights,
      buttons,
      pollQuestion,
      pollOptions,
      isActive,
      metaTitle,
      metaDescription,
    } = body;

    if (!id) {
      return NextResponse.json(
        { error: "شناسه صفحه الزامی است" },
        { status: 400 }
      );
    }

    let nextSlug: string | undefined;
    if (rawSlug !== undefined && String(rawSlug).trim()) {
      const candidate = slugifyText(String(rawSlug), "page");
      const conflict = await prisma.campaignPage.findFirst({
        where: { slug: candidate, NOT: { id } },
      });
      if (conflict) {
        return NextResponse.json(
          { error: "این آدرس (Slug) قبلاً برای صفحه دیگری ثبت شده است" },
          { status: 409 }
        );
      }
      nextSlug = candidate;
    }

    const data: Record<string, unknown> = {};
    if (nextSlug) data.slug = nextSlug;
    if (title !== undefined) data.title = String(title).trim();
    if (badge !== undefined) {
      data.badge = badge && String(badge).trim() ? String(badge).trim() : null;
    }
    if (coverImage !== undefined) {
      data.coverImage =
        coverImage && String(coverImage).trim()
          ? String(coverImage).trim()
          : null;
    }
    if (content !== undefined) data.content = String(content).trim();
    if (highlights !== undefined) {
      const cleanHighlights = Array.isArray(highlights)
        ? highlights.map((h: unknown) => String(h).trim()).filter(Boolean)
        : parseStringArray(typeof highlights === "string" ? highlights : "[]");
      data.highlights = JSON.stringify(cleanHighlights);
    }
    if (buttons !== undefined) {
      const cleanButtons = Array.isArray(buttons)
        ? parseCampaignButtons(JSON.stringify(buttons))
        : parseCampaignButtons(typeof buttons === "string" ? buttons : "[]");
      data.buttons = JSON.stringify(cleanButtons);
    }
    if (pollQuestion !== undefined) {
      data.pollQuestion =
        pollQuestion && String(pollQuestion).trim()
          ? String(pollQuestion).trim()
          : null;
    }
    if (pollOptions !== undefined) {
      const existing = await prisma.campaignPage.findUnique({
        where: { id },
        select: { pollOptions: true },
      });
      const existingVotes = new Map(
        parsePollOptions(existing?.pollOptions).map((o) => [o.id, o.votes])
      );
      const cleanPollOptions = Array.isArray(pollOptions)
        ? pollOptions
            .map((o: unknown, idx: number) => {
              if (typeof o === "string") {
                const optId = `opt-${idx + 1}`;
                return {
                  id: optId,
                  label: o.trim(),
                  votes: existingVotes.get(optId) ?? 0,
                };
              }
              const obj = o as { id?: string; label?: string; votes?: number };
              const optId = String(obj?.id || `opt-${idx + 1}`);
              return {
                id: optId,
                label: String(obj?.label || "").trim(),
                votes:
                  obj?.votes !== undefined
                    ? Math.max(0, Number(obj.votes) || 0)
                    : existingVotes.get(optId) ?? 0,
              };
            })
            .filter((o) => o.label)
        : parsePollOptions(typeof pollOptions === "string" ? pollOptions : "[]");
      data.pollOptions = JSON.stringify(cleanPollOptions);
    }
    if (isActive !== undefined) data.isActive = Boolean(isActive);
    if (metaTitle !== undefined) {
      data.metaTitle =
        metaTitle && String(metaTitle).trim()
          ? String(metaTitle).trim()
          : null;
    }
    if (metaDescription !== undefined) {
      data.metaDescription =
        metaDescription && String(metaDescription).trim()
          ? String(metaDescription).trim()
          : null;
    }

    const updated = await prisma.campaignPage.update({
      where: { id },
      data,
    });

    return NextResponse.json(updated);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("یافت نشد") || message.includes("معتبر نیست")) {
      return NextResponse.json({ error: message }, { status: 404 });
    }
    return safeServerError(error, "PATCH /api/pages");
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
        { error: "شناسه صفحه الزامی است" },
        { status: 400 }
      );
    }

    await prisma.campaignPage.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return safeServerError(error, "DELETE /api/pages");
  }
}
