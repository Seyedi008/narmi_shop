import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { STORE_CONFIG } from "@/data/mockData";
import { getAuthenticatedUser, isAdminAuthenticated } from "@/lib/session";
import { validateAndCalculateCoupon } from "@/lib/coupons";
import {
  isValidIranPhone,
  isValidPostalCode,
  normalizeDigits,
} from "@/lib/utils";
import {
  checkRateLimit,
  csrfForbiddenResponse,
  getClientIp,
  rateLimitResponse,
  safeServerError,
  verifySameOrigin,
} from "@/lib/security";

const ALLOWED_ORDER_STATUSES = [
  "registered",
  "preparing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
] as const;

const CHANNEL_LABELS: Record<string, string> = {
  website: "سایت",
  bale: "کانال بله",
  instagram: "اینستاگرام",
  telegram: "تلگرام",
  phone: "تلفنی",
  in_person: "حضوری",
};

function calculateShippingCost(
  subtotal: number,
  freeThreshold: number,
  flatShipping: number,
  shippingMethod: string
): number {
  if (shippingMethod === "courier") {
    return Math.round(flatShipping * 1.8);
  }
  if (subtotal >= freeThreshold) {
    return 0;
  }
  if (shippingMethod === "tipax") {
    return Math.round(flatShipping * 1.5);
  }
  return flatShipping;
}

export async function GET(req: Request) {
  try {
    const isAdmin = await isAdminAuthenticated();
    const { searchParams } = new URL(req.url);
    const phoneParam = searchParams.get("phone");

    const orderInclude = {
      items: {
        include: {
          variant: {
            include: {
              product: {
                include: {
                  images: { orderBy: { order: "asc" as const } },
                },
              },
            },
          },
        },
      },
    };

    if (isAdmin) {
      const orders = await prisma.order.findMany({
        where: phoneParam ? { phone: phoneParam } : undefined,
        include: orderInclude,
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json(orders);
    }

    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { error: "لطفاً وارد حساب کاربری شوید" },
        { status: 401 }
      );
    }

    const addresses = await prisma.address.findMany({
      where: { userId: user.id },
      select: { phone: true },
    });

    const userPhones = Array.from(
      new Set([user.phone, ...addresses.map((a) => a.phone)])
    );

    const orders = await prisma.order.findMany({
      where: {
        OR: [{ userId: user.id }, { phone: { in: userPhones } }],
      },
      include: orderInclude,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(orders);
  } catch (error: unknown) {
    return safeServerError(error, "GET /api/orders");
  }
}

export async function POST(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return csrfForbiddenResponse();
    }

    const body = await req.json();

    // ثبت فروش / سفارش دستی توسط مدیر (مثلاً فروش از بله، اینستاگرام یا حضوری)
    if (body?.isManualAdminOrder === true) {
      if (!(await isAdminAuthenticated())) {
        return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
      }

      const {
        customerName,
        phone,
        province,
        city,
        address,
        postalCode,
        channel,
        status,
        shippingMethod,
        shippingCost,
        discount,
        trackingCode,
        adminNote,
        saleDate,
        items,
      } = body;

      if (!customerName || !String(customerName).trim()) {
        return NextResponse.json(
          { error: "نام خریدار الزامی است" },
          { status: 400 }
        );
      }

      if (!Array.isArray(items) || items.length === 0) {
        return NextResponse.json(
          { error: "حداقل یک محصول برای ثبت فروش انتخاب کنید" },
          { status: 400 }
        );
      }

      const safeChannel = Object.prototype.hasOwnProperty.call(
        CHANNEL_LABELS,
        String(channel || "")
      )
        ? String(channel)
        : "bale";

      const allowedManualStatuses = [
        "registered",
        "preparing",
        "shipped",
        "delivered",
      ];
      const safeStatus = allowedManualStatuses.includes(String(status))
        ? String(status)
        : "delivered";

      const normalizedManualItems = items.map(
        (it: { variantId?: string; quantity?: number; unitPrice?: number }) => ({
          variantId: String(it.variantId || ""),
          quantity: Math.floor(Number(it.quantity) || 0),
          unitPrice:
            it.unitPrice !== undefined && Number(it.unitPrice) >= 0
              ? Math.floor(Number(it.unitPrice))
              : undefined,
        })
      );

      if (
        normalizedManualItems.some((it) => !it.variantId || it.quantity <= 0)
      ) {
        return NextResponse.json(
          { error: "اطلاعات اقلام فروش نامعتبر است" },
          { status: 400 }
        );
      }

      const manualOrderNumber = `NRM-${Math.floor(100000 + Math.random() * 900000)}`;
      const parsedDate =
        saleDate && !Number.isNaN(Date.parse(String(saleDate)))
          ? new Date(String(saleDate))
          : undefined;

      const createdManual = await prisma.$transaction(async (tx) => {
        const variantIds = normalizedManualItems.map((it) => it.variantId);
        const dbVariants = await tx.productVariant.findMany({
          where: { id: { in: variantIds } },
          include: { product: { select: { title: true } } },
        });
        const variantMap = new Map(dbVariants.map((v) => [v.id, v]));

        let computedSubtotal = 0;
        const orderItemsCreate: {
          variantId: string;
          quantity: number;
          unitPrice: number;
        }[] = [];

        for (const item of normalizedManualItems) {
          const variant = variantMap.get(item.variantId);
          if (!variant || variant.colorHex === "__archived__") {
            throw new Error("مدل انتخاب‌شده یافت نشد یا آرشیو شده است");
          }
          if (variant.stock < item.quantity) {
            throw new Error(
              `موجودی «${variant.product.title} - ${variant.colorName} (${variant.size})» کافی نیست (موجودی فعلی: ${variant.stock})`
            );
          }

          const updatedStock = await tx.productVariant.updateMany({
            where: { id: variant.id, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
          if (updatedStock.count === 0) {
            throw new Error(
              `موجودی «${variant.product.title} - ${variant.colorName}» کافی نیست`
            );
          }

          const finalUnitPrice =
            item.unitPrice !== undefined ? item.unitPrice : variant.price;
          computedSubtotal += finalUnitPrice * item.quantity;
          orderItemsCreate.push({
            variantId: variant.id,
            quantity: item.quantity,
            unitPrice: finalUnitPrice,
          });
        }

        const safeShippingCost = Math.max(0, Math.floor(Number(shippingCost) || 0));
        const safeDiscount = Math.max(0, Math.floor(Number(discount) || 0));
        const computedTotal = Math.max(
          0,
          computedSubtotal - safeDiscount + safeShippingCost
        );

        const cleanPhone = phone?.trim()
          ? normalizeDigits(String(phone).trim())
          : "ثبت دستی";

        return tx.order.create({
          data: {
            orderNumber: manualOrderNumber,
            customerName: String(customerName).trim(),
            phone: cleanPhone,
            province: province?.trim()
              ? String(province).trim()
              : CHANNEL_LABELS[safeChannel],
            city: city?.trim() ? String(city).trim() : "فروش مستقیم",
            address: address?.trim()
              ? String(address).trim()
              : `ثبت دستی فروش از ${CHANNEL_LABELS[safeChannel]}`,
            postalCode: postalCode?.trim()
              ? normalizeDigits(String(postalCode).trim())
              : null,
            subtotal: computedSubtotal,
            shippingCost: safeShippingCost,
            discount: safeDiscount,
            discountCode: safeDiscount > 0 ? "MANUAL" : null,
            shippingMethod:
              shippingMethod === "tipax" ||
              shippingMethod === "courier" ||
              shippingMethod === "in_person"
                ? String(shippingMethod)
                : "post",
            channel: safeChannel,
            adminNote: adminNote?.trim() ? String(adminNote).trim() : null,
            total: computedTotal,
            status: safeStatus,
            trackingCode: trackingCode?.trim()
              ? String(trackingCode).trim()
              : null,
            ...(parsedDate ? { createdAt: parsedDate } : {}),
            items: {
              create: orderItemsCreate,
            },
          },
          include: {
            items: {
              include: {
                variant: {
                  include: {
                    product: {
                      include: {
                        images: { orderBy: { order: "asc" } },
                      },
                    },
                  },
                },
              },
            },
          },
        });
      });

      return NextResponse.json(createdManual, { status: 201 });
    }

    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { error: "لطفاً ابتدا وارد حساب کاربری شوید" },
        { status: 401 }
      );
    }

    const ip = getClientIp(req);
    const orderRate = checkRateLimit(
      `order-create:${user.id}:${ip}`,
      10,
      15 * 60 * 1000
    );
    if (!orderRate.allowed) {
      return rateLimitResponse(orderRate.retryAfterSec);
    }

    const {
      customerName,
      phone,
      province,
      city,
      address,
      postalCode,
      items,
      discountCode,
      shippingMethod,
    } = body;

    if (
      !customerName?.trim() ||
      !phone?.trim() ||
      !province?.trim() ||
      !city?.trim() ||
      !address?.trim() ||
      !postalCode?.trim()
    ) {
      return NextResponse.json(
        { error: "لطفاً تمام اطلاعات آدرس و کد پستی را تکمیل کنید" },
        { status: 400 }
      );
    }

    const cleanPhone = normalizeDigits(String(phone).trim());
    if (!isValidIranPhone(cleanPhone)) {
      return NextResponse.json(
        { error: "شماره تماس معتبر نیست" },
        { status: 400 }
      );
    }

    const cleanPostalCode = normalizeDigits(String(postalCode).trim());
    if (!isValidPostalCode(cleanPostalCode)) {
      return NextResponse.json(
        { error: "کد پستی باید ۱۰ رقم باشد" },
        { status: 400 }
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "سبد خرید شما خالی است" },
        { status: 400 }
      );
    }

    const normalizedItems = items.map(
      (it: { variantId?: string; quantity?: number }) => ({
        variantId: String(it.variantId || ""),
        quantity: Math.floor(Number(it.quantity) || 0),
      })
    );

    if (normalizedItems.some((it) => !it.variantId || it.quantity <= 0)) {
      return NextResponse.json(
        { error: "اطلاعات اقلام سفارش نامعتبر است" },
        { status: 400 }
      );
    }

    const safeShippingMethod =
      shippingMethod === "tipax" || shippingMethod === "courier"
        ? shippingMethod
        : "post";

    const orderNumber = `NR-${Math.floor(100000 + Math.random() * 900000)}`;

    const createdOrder = await prisma.$transaction(async (tx) => {
      const variantIds = normalizedItems.map((it) => it.variantId);
      const dbVariants = await tx.productVariant.findMany({
        where: { id: { in: variantIds } },
        include: { product: { select: { title: true } } },
      });

      const variantMap = new Map(dbVariants.map((v) => [v.id, v]));

      let computedSubtotal = 0;
      const orderItemsCreate: {
        variantId: string;
        quantity: number;
        unitPrice: number;
      }[] = [];

      for (const item of normalizedItems) {
        const variant = variantMap.get(item.variantId);
        if (!variant || variant.colorHex === "__archived__") {
          throw new Error("یکی از محصولات سبد خرید دیگر موجود نیست");
        }
        if (variant.stock < item.quantity) {
          throw new Error(
            `موجودی «${variant.product.title} - ${variant.colorName} (${variant.size})» کافی نیست (موجودی فعلی: ${variant.stock})`
          );
        }

        const updatedStock = await tx.productVariant.updateMany({
          where: { id: variant.id, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (updatedStock.count === 0) {
          throw new Error(
            `موجودی «${variant.product.title} - ${variant.colorName}» هم‌اکنون به پایان رسیده است`
          );
        }

        computedSubtotal += variant.price * item.quantity;
        orderItemsCreate.push({
          variantId: variant.id,
          quantity: item.quantity,
          unitPrice: variant.price,
        });
      }

      const settings = await tx.storeSettings.findUnique({ where: { id: 1 } });
      const freeThreshold =
        settings?.freeShippingThreshold ?? STORE_CONFIG.freeShippingThreshold;
      const flatShipping =
        settings?.shippingCost ?? STORE_CONFIG.shippingCost;

      let computedDiscount = 0;
      let appliedCode: string | null = null;
      const rawCode = String(discountCode || "").trim();

      if (rawCode) {
        const couponResult = await validateAndCalculateCoupon(
          tx,
          rawCode,
          computedSubtotal,
          user
        );
        if (!couponResult.valid) {
          throw new Error(couponResult.message);
        }
        computedDiscount = couponResult.discountAmount;
        appliedCode = couponResult.code;

        if (couponResult.discountId) {
          await tx.discountCode.update({
            where: { id: couponResult.discountId },
            data: { usedCount: { increment: 1 } },
          });
        }
      }

      const computedShipping = calculateShippingCost(
        computedSubtotal,
        freeThreshold,
        flatShipping,
        safeShippingMethod
      );

      const computedTotal = Math.max(
        0,
        computedSubtotal - computedDiscount + computedShipping
      );

      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: user.id,
          customerName: String(customerName).trim(),
          phone: cleanPhone,
          province: String(province).trim(),
          city: String(city).trim(),
          address: String(address).trim(),
          postalCode: cleanPostalCode,
          subtotal: computedSubtotal,
          shippingCost: computedShipping,
          discount: computedDiscount,
          discountCode: appliedCode,
          shippingMethod: safeShippingMethod,
          total: computedTotal,
          status: "registered",
          items: {
            create: orderItemsCreate,
          },
        },
        include: {
          items: {
            include: {
              variant: {
                include: { product: true },
              },
            },
          },
        },
      });

      await tx.cartItemDb.deleteMany({ where: { userId: user.id } });
      return order;
    });

    return NextResponse.json(createdOrder, { status: 201 });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "";
    const isClientBusinessError =
      message.includes("موجودی") ||
      message.includes("موجود نیست") ||
      message.includes("کد تخفیف") ||
      message.includes("خرید اول") ||
      message.includes("حداقل مبلغ");
    if (isClientBusinessError) {
      return NextResponse.json({ error: message }, { status: 400 });
    }
    return safeServerError(error, "POST /api/orders");
  }
}

export async function PATCH(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return csrfForbiddenResponse();
    }

    const body = await req.json();
    const { id, status, trackingCode, userCancel } = body;

    if (!id) {
      return NextResponse.json(
        { error: "شناسه سفارش الزامی است" },
        { status: 400 }
      );
    }

    if (userCancel) {
      const user = await getAuthenticatedUser();
      if (!user) {
        return NextResponse.json(
          { error: "لطفاً وارد حساب کاربری شوید" },
          { status: 401 }
        );
      }

      const addresses = await prisma.address.findMany({
        where: { userId: user.id },
        select: { phone: true },
      });
      const userPhones = new Set([user.phone, ...addresses.map((a) => a.phone)]);

      const existing = await prisma.order.findUnique({
        where: { id },
        include: { items: true },
      });

      const isOwner =
        existing &&
        (existing.userId === user.id || userPhones.has(existing.phone));

      if (!existing || !isOwner) {
        return NextResponse.json({ error: "سفارش یافت نشد" }, { status: 404 });
      }
      if (!["registered", "preparing"].includes(existing.status)) {
        return NextResponse.json(
          { error: "سفارش پس از ارسال دیگر قابل لغو نیست" },
          { status: 400 }
        );
      }

      const cancelled = await prisma.$transaction(async (tx) => {
        for (const item of existing.items) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { increment: item.quantity } },
          });
        }
        return tx.order.update({
          where: { id },
          data: { status: "cancelled" },
        });
      });

      return NextResponse.json(cancelled);
    }

    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
    }

    if (
      status !== undefined &&
      !ALLOWED_ORDER_STATUSES.includes(
        status as (typeof ALLOWED_ORDER_STATUSES)[number]
      )
    ) {
      return NextResponse.json(
        { error: "وضعیت سفارش نامعتبر است" },
        { status: 400 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id },
        include: { items: true },
      });
      if (!existing) {
        throw new Error("سفارش یافت نشد");
      }

      if (status !== undefined && status !== existing.status) {
        if (status === "cancelled" && existing.status !== "cancelled") {
          for (const item of existing.items) {
            await tx.productVariant.update({
              where: { id: item.variantId },
              data: { stock: { increment: item.quantity } },
            });
          }
        } else if (existing.status === "cancelled" && status !== "cancelled") {
          for (const item of existing.items) {
            await tx.productVariant.update({
              where: { id: item.variantId },
              data: { stock: { decrement: item.quantity } },
            });
          }
        }
      }

      return tx.order.update({
        where: { id },
        data: {
          ...(status !== undefined ? { status } : {}),
          ...(trackingCode !== undefined ? { trackingCode } : {}),
        },
      });
    });

    return NextResponse.json(updated);
  } catch (error: unknown) {
    return safeServerError(error, "PATCH /api/orders");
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
    const idParam = searchParams.get("id");
    const restoreStockParam = searchParams.get("restoreStock");

    let bodyIds: string[] = [];
    let bodyRestoreStock: boolean | undefined;
    if (!idParam) {
      try {
        const body = await req.json();
        if (Array.isArray(body?.ids)) {
          bodyIds = body.ids.filter(
            (v: unknown): v is string => typeof v === "string" && v.trim().length > 0
          );
        }
        if (typeof body?.restoreStock === "boolean") {
          bodyRestoreStock = body.restoreStock;
        }
      } catch {
        // بدنه JSON اختیاری است
      }
    }

    const targetIds = idParam ? [idParam] : Array.from(new Set(bodyIds));
    if (targetIds.length === 0) {
      return NextResponse.json(
        { error: "شناسه سفارش برای حذف الزامی است" },
        { status: 400 }
      );
    }

    const shouldRestoreStock =
      restoreStockParam === "1" ||
      restoreStockParam === "true" ||
      bodyRestoreStock === true;

    const result = await prisma.$transaction(async (tx) => {
      const ordersToDelete = await tx.order.findMany({
        where: { id: { in: targetIds } },
        include: { items: true },
      });

      if (ordersToDelete.length === 0) {
        return { deletedCount: 0 };
      }

      if (shouldRestoreStock) {
        for (const ord of ordersToDelete) {
          if (ord.status === "registered" || ord.status === "preparing") {
            for (const item of ord.items) {
              await tx.productVariant.updateMany({
                where: { id: item.variantId },
                data: { stock: { increment: item.quantity } },
              });
            }
          }
        }
      }

      await tx.orderItem.deleteMany({
        where: { orderId: { in: ordersToDelete.map((o) => o.id) } },
      });

      const deleted = await tx.order.deleteMany({
        where: { id: { in: ordersToDelete.map((o) => o.id) } },
      });

      return { deletedCount: deleted.count };
    });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "سفارش یافت نشد" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      deletedCount: result.deletedCount,
    });
  } catch (error: unknown) {
    return safeServerError(error, "DELETE /api/orders");
  }
}
