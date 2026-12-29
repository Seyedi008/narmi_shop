import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/session";
import { slugifyText } from "@/lib/seo";
import { parseStringArray } from "@/lib/home-types";
import {
  csrfForbiddenResponse,
  safeServerError,
  sanitizeRelativeOrHttpsUrl,
  verifySameOrigin,
} from "@/lib/security";

function estimateReadingMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.min(30, Math.ceil(words / 180)));
}

export async function GET(req: Request) {
  try {
    const isAdmin = await isAdminAuthenticated();
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");
    const category = searchParams.get("category");

    if (slug) {
      const decoded = decodeURIComponent(slug);
      const post = await prisma.blogPost.findFirst({
        where: {
          slug: decoded,
          ...(isAdmin ? {} : { isPublished: true }),
        },
      });
      if (!post) {
        return NextResponse.json({ error: "مقاله یافت نشد" }, { status: 404 });
      }
      return NextResponse.json(post);
    }

    const posts = await prisma.blogPost.findMany({
      where: {
        ...(isAdmin ? {} : { isPublished: true }),
        ...(category && category !== "all" ? { category } : {}),
      },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    });

    return NextResponse.json(posts);
  } catch (error: unknown) {
    return safeServerError(error, "GET /api/blog");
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
      excerpt,
      content,
      coverImage,
      category,
      readingTime,
      authorName,
      tags,
      relatedProductIds,
      isPublished,
      isFeatured,
      metaTitle,
      metaDescription,
    } = body;

    if (!title?.trim() || !content?.trim()) {
      return NextResponse.json(
        { error: "عنوان و متن مقاله الزامی است" },
        { status: 400 }
      );
    }

    let slug = slugifyText(String(rawSlug || title), "article");
    const existing = await prisma.blogPost.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-5)}`;
    }

    const cleanTags = Array.isArray(tags)
      ? tags.map((t: unknown) => String(t).trim()).filter(Boolean)
      : parseStringArray(typeof tags === "string" ? tags : "[]");

    const cleanProductIds = Array.isArray(relatedProductIds)
      ? relatedProductIds.map((id: unknown) => String(id).trim()).filter(Boolean)
      : parseStringArray(
          typeof relatedProductIds === "string" ? relatedProductIds : "[]"
        );

    const cleanContent = String(content).trim();
    const cleanExcerpt =
      excerpt && String(excerpt).trim()
        ? String(excerpt).trim()
        : cleanContent.replace(/^[#>\-\s]+/gm, "").slice(0, 170).trim();

    const created = await prisma.blogPost.create({
      data: {
        slug,
        title: String(title).trim(),
        excerpt: cleanExcerpt,
        content: cleanContent,
        coverImage: coverImage ? sanitizeRelativeOrHttpsUrl(coverImage) : null,
        category:
          category && String(category).trim()
            ? String(category).trim()
            : "راهنمای خرید",
        readingTime:
          Number(readingTime) > 0
            ? Math.min(60, Math.floor(Number(readingTime)))
            : estimateReadingMinutes(cleanContent),
        authorName:
          authorName && String(authorName).trim()
            ? String(authorName).trim()
            : "تحریریه نرمی‌شاپ",
        tags: JSON.stringify(cleanTags),
        relatedProductIds: JSON.stringify(cleanProductIds),
        isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
        isFeatured: Boolean(isFeatured),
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
    return safeServerError(error, "POST /api/blog");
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
    const {
      id,
      title,
      slug: rawSlug,
      excerpt,
      content,
      coverImage,
      category,
      readingTime,
      authorName,
      tags,
      relatedProductIds,
      isPublished,
      isFeatured,
      metaTitle,
      metaDescription,
    } = body;

    if (!id) {
      return NextResponse.json(
        { error: "شناسه مقاله الزامی است" },
        { status: 400 }
      );
    }

    const data: Record<string, unknown> = {};

    if (title !== undefined) {
      if (!String(title).trim()) {
        return NextResponse.json(
          { error: "عنوان مقاله نمی‌تواند خالی باشد" },
          { status: 400 }
        );
      }
      data.title = String(title).trim();
    }

    if (rawSlug !== undefined && String(rawSlug).trim()) {
      const candidate = slugifyText(String(rawSlug), "article");
      const conflict = await prisma.blogPost.findFirst({
        where: { slug: candidate, NOT: { id } },
      });
      if (conflict) {
        return NextResponse.json(
          { error: "این آدرس (Slug) قبلاً برای مقاله دیگری ثبت شده است" },
          { status: 409 }
        );
      }
      data.slug = candidate;
    }

    if (excerpt !== undefined) data.excerpt = String(excerpt).trim();
    if (content !== undefined) {
      const clean = String(content).trim();
      data.content = clean;
      if (readingTime === undefined) {
        data.readingTime = estimateReadingMinutes(clean);
      }
    }
    if (coverImage !== undefined) {
      data.coverImage = coverImage
        ? sanitizeRelativeOrHttpsUrl(coverImage)
        : null;
    }
    if (category !== undefined) {
      data.category = String(category).trim() || "راهنمای خرید";
    }
    if (readingTime !== undefined && Number(readingTime) > 0) {
      data.readingTime = Math.min(60, Math.floor(Number(readingTime)));
    }
    if (authorName !== undefined) {
      data.authorName = String(authorName).trim() || "تحریریه نرمی‌شاپ";
    }
    if (tags !== undefined) {
      const cleanTags = Array.isArray(tags)
        ? tags.map((t: unknown) => String(t).trim()).filter(Boolean)
        : parseStringArray(typeof tags === "string" ? tags : "[]");
      data.tags = JSON.stringify(cleanTags);
    }
    if (relatedProductIds !== undefined) {
      const cleanIds = Array.isArray(relatedProductIds)
        ? relatedProductIds
            .map((pid: unknown) => String(pid).trim())
            .filter(Boolean)
        : parseStringArray(
            typeof relatedProductIds === "string" ? relatedProductIds : "[]"
          );
      data.relatedProductIds = JSON.stringify(cleanIds);
    }
    if (isPublished !== undefined) data.isPublished = Boolean(isPublished);
    if (isFeatured !== undefined) data.isFeatured = Boolean(isFeatured);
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

    const updated = await prisma.blogPost.update({
      where: { id },
      data,
    });

    return NextResponse.json(updated);
  } catch (error: unknown) {
    return safeServerError(error, "PATCH /api/blog");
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
        { error: "شناسه مقاله الزامی است" },
        { status: 400 }
      );
    }

    await prisma.blogPost.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return safeServerError(error, "DELETE /api/blog");
  }
}
