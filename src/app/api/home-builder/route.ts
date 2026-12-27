import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/session";
import { DEFAULT_HOME_SECTIONS_SEED } from "@/lib/home-types";
import { getDefaultStoreSettings } from "@/lib/store-data";
import {
  csrfForbiddenResponse,
  safeServerError,
  verifySameOrigin,
} from "@/lib/security";

export async function GET(req: Request) {
  try {
    const isAdmin = await isAdminAuthenticated();
    const { searchParams } = new URL(req.url);
    const shouldInit = searchParams.get("init") === "1";

    if (isAdmin && shouldInit) {
      const existingSlides = await prisma.heroSlide.count();
      if (existingSlides === 0) {
        const settings = await prisma.storeSettings.findUnique({
          where: { id: 1 },
        });
        const def = getDefaultStoreSettings();
        await prisma.heroSlide.create({
          data: {
            badge: settings?.heroBadge || def.heroBadge,
            title: settings?.heroTitle || def.heroTitle,
            subtitle: settings?.heroSubtitle || def.heroSubtitle,
            image: settings?.heroImage || def.heroImage,
            ctaText: "مشاهده و خرید کلکسیون",
            ctaLink: "/products",
            config: JSON.stringify({
              layoutMode: "split",
              theme: "rose",
              showStorePerks: true,
              showCta: true,
            }),
            order: 0,
            isActive: true,
          },
        });
      }

      const existingSections = await prisma.homeSection.count();
      if (existingSections === 0) {
        for (const sec of DEFAULT_HOME_SECTIONS_SEED) {
          await prisma.homeSection.create({ data: sec });
        }
      }
    }

    const [slides, sections, settings] = await Promise.all([
      prisma.heroSlide.findMany({
        where: isAdmin ? undefined : { isActive: true },
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      }),
      prisma.homeSection.findMany({
        where: isAdmin ? undefined : { isActive: true },
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      }),
      prisma.storeSettings.findUnique({ where: { id: 1 } }),
    ]);

    return NextResponse.json({
      slides,
      sections,
      heroAutoplayMs: settings?.heroAutoplayMs ?? 5000,
      showHero: settings?.showHero ?? true,
    });
  } catch (error: unknown) {
    return safeServerError(error, "GET /api/home-builder");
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

    if (body.action === "reset_defaults") {
      await prisma.homeSection.deleteMany({});
      for (const sec of DEFAULT_HOME_SECTIONS_SEED) {
        await prisma.homeSection.create({ data: sec });
      }
      const sections = await prisma.homeSection.findMany({
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      });
      return NextResponse.json({ sections });
    }

    if (body.entity === "slide") {
      const {
        badge,
        title,
        subtitle,
        image,
        ctaText,
        ctaLink,
        config,
        isActive,
      } = body;
      if (!title?.trim() || !image?.trim()) {
        return NextResponse.json(
          { error: "عنوان و تصویر اسلاید الزامی است" },
          { status: 400 }
        );
      }

      const maxOrder = await prisma.heroSlide.aggregate({
        _max: { order: true },
      });
      const nextOrder = (maxOrder._max.order ?? -1) + 1;
      const configStr =
        config !== undefined
          ? typeof config === "string"
            ? config
            : JSON.stringify(config || {})
          : "{}";

      const created = await prisma.heroSlide.create({
        data: {
          badge: badge?.trim() || null,
          title: String(title).trim(),
          subtitle: subtitle?.trim() || null,
          image: String(image).trim(),
          ctaText: ctaText !== undefined ? String(ctaText).trim() : "مشاهده بیشتر",
          ctaLink: ctaLink?.trim() || "/products",
          config: configStr,
          order: nextOrder,
          isActive: isActive !== undefined ? Boolean(isActive) : true,
        },
      });
      return NextResponse.json(created, { status: 201 });
    }

    if (body.entity === "section") {
      const { type, title, subtitle, config, isActive } = body;
      if (!type || !title?.trim()) {
        return NextResponse.json(
          { error: "نوع و عنوان بخش الزامی است" },
          { status: 400 }
        );
      }

      const maxOrder = await prisma.homeSection.aggregate({
        _max: { order: true },
      });
      const nextOrder = (maxOrder._max.order ?? -1) + 1;

      const configStr =
        typeof config === "string"
          ? config
          : JSON.stringify(config || {});

      const created = await prisma.homeSection.create({
        data: {
          type: String(type),
          title: String(title).trim(),
          subtitle: subtitle?.trim() || null,
          config: configStr,
          order: nextOrder,
          isActive: isActive !== undefined ? Boolean(isActive) : true,
        },
      });
      return NextResponse.json(created, { status: 201 });
    }

    return NextResponse.json({ error: "نوع عملیات نامعتبر است" }, { status: 400 });
  } catch (error: unknown) {
    return safeServerError(error, "POST /api/home-builder");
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

    // تنظیمات کلی اسلایدر صفحه اصلی
    if (body.entity === "hero_settings") {
      const defaults = getDefaultStoreSettings();
      const heroAutoplayMs = Math.max(
        1500,
        Math.min(30000, Number(body.heroAutoplayMs) || 5000)
      );
      const showHero =
        body.showHero !== undefined ? Boolean(body.showHero) : true;

      const updated = await prisma.storeSettings.upsert({
        where: { id: 1 },
        update: { heroAutoplayMs, showHero },
        create: {
          id: 1,
          freeShippingThreshold: defaults.freeShippingThreshold,
          shippingCost: defaults.shippingCost,
          firstOrderDiscountPct: defaults.firstOrderDiscountPct,
          returnWindowHours: defaults.returnWindowHours,
          heroBadge: defaults.heroBadge,
          heroTitle: defaults.heroTitle,
          heroSubtitle: defaults.heroSubtitle,
          heroImage: defaults.heroImage,
          heroAutoplayMs,
          showHero,
        },
      });
      return NextResponse.json(updated);
    }

    // جابه‌جایی ترتیب اسلایدها یا بخش‌ها
    if (body.action === "reorder" && Array.isArray(body.orderedIds)) {
      const ids: string[] = body.orderedIds.map((id: unknown) => String(id));
      await prisma.$transaction(
        ids.map((id, idx) =>
          body.entity === "slide"
            ? prisma.heroSlide.update({ where: { id }, data: { order: idx } })
            : prisma.homeSection.update({ where: { id }, data: { order: idx } })
        )
      );
      return NextResponse.json({ success: true });
    }

    if (body.entity === "slide") {
      const {
        id,
        badge,
        title,
        subtitle,
        image,
        ctaText,
        ctaLink,
        config,
        isActive,
      } = body;
      if (!id) {
        return NextResponse.json(
          { error: "شناسه اسلاید الزامی است" },
          { status: 400 }
        );
      }

      const configStr =
        config !== undefined
          ? typeof config === "string"
            ? config
            : JSON.stringify(config || {})
          : undefined;

      const updated = await prisma.heroSlide.update({
        where: { id },
        data: {
          ...(badge !== undefined ? { badge: badge?.trim() || null } : {}),
          ...(title !== undefined ? { title: String(title).trim() } : {}),
          ...(subtitle !== undefined
            ? { subtitle: subtitle?.trim() || null }
            : {}),
          ...(image !== undefined ? { image: String(image).trim() } : {}),
          ...(ctaText !== undefined
            ? { ctaText: String(ctaText).trim() }
            : {}),
          ...(ctaLink !== undefined
            ? { ctaLink: String(ctaLink).trim() || "/products" }
            : {}),
          ...(configStr !== undefined ? { config: configStr } : {}),
          ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
        },
      });
      return NextResponse.json(updated);
    }

    if (body.entity === "section") {
      const { id, type, title, subtitle, config, isActive } = body;
      if (!id) {
        return NextResponse.json(
          { error: "شناسه بخش الزامی است" },
          { status: 400 }
        );
      }

      const configStr =
        config === undefined
          ? undefined
          : typeof config === "string"
          ? config
          : JSON.stringify(config || {});

      const updated = await prisma.homeSection.update({
        where: { id },
        data: {
          ...(type !== undefined ? { type: String(type) } : {}),
          ...(title !== undefined ? { title: String(title).trim() } : {}),
          ...(subtitle !== undefined
            ? { subtitle: subtitle?.trim() || null }
            : {}),
          ...(configStr !== undefined ? { config: configStr } : {}),
          ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
        },
      });
      return NextResponse.json(updated);
    }

    return NextResponse.json({ error: "درخواست نامعتبر" }, { status: 400 });
  } catch (error: unknown) {
    return safeServerError(error, "PATCH /api/home-builder");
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
    const entity = searchParams.get("entity");
    const id = searchParams.get("id");

    if (!entity || !id) {
      return NextResponse.json(
        { error: "نوع و شناسه الزامی است" },
        { status: 400 }
      );
    }

    if (entity === "slide") {
      await prisma.heroSlide.delete({ where: { id } });
      return NextResponse.json({ success: true });
    }

    if (entity === "section") {
      await prisma.homeSection.delete({ where: { id } });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "نوع نامعتبر" }, { status: 400 });
  } catch (error: unknown) {
    return safeServerError(error, "DELETE /api/home-builder");
  }
}
