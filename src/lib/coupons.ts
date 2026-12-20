import { PrismaClient } from "@prisma/client";
import { STORE_CONFIG } from "@/data/mockData";

export interface CouponValidationResult {
  valid: boolean;
  code: string;
  discountAmount: number;
  discountId?: string;
  message: string;
}

type PrismaLike = Pick<
  PrismaClient,
  "discountCode" | "order" | "storeSettings" | "address"
>;

export async function validateAndCalculateCoupon(
  db: PrismaLike,
  rawCode: string,
  subtotal: number,
  user?: { id: string; phone: string } | null
): Promise<CouponValidationResult> {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return {
      valid: false,
      code: "",
      discountAmount: 0,
      message: "کد تخفیف وارد نشده است",
    };
  }

  const dbCoupon = await db.discountCode.findUnique({ where: { code } });

  // پشتیبانی سازگار برای کد پیش‌فرض NARMI10 در صورت عدم ثبت در جدول کدهای تخفیف
  if (!dbCoupon) {
    if (code === "NARMI10") {
      const settings = await db.storeSettings.findUnique({ where: { id: 1 } });
      const pct =
        settings?.firstOrderDiscountPct ?? STORE_CONFIG.firstOrderDiscountPct;
      const discountAmount = Math.round((subtotal * pct) / 100);
      return {
        valid: true,
        code,
        discountAmount,
        message: "کد تخفیف با موفقیت اعمال شد 🎉",
      };
    }

    return {
      valid: false,
      code,
      discountAmount: 0,
      message: "کد تخفیف معتبر نیست",
    };
  }

  if (!dbCoupon.isActive) {
    return {
      valid: false,
      code,
      discountAmount: 0,
      message: "این کد تخفیف غیرفعال شده است",
    };
  }

  if (dbCoupon.expiresAt && dbCoupon.expiresAt.getTime() < Date.now()) {
    return {
      valid: false,
      code,
      discountAmount: 0,
      message: "مهلت استفاده از این کد تخفیف به پایان رسیده است",
    };
  }

  if (dbCoupon.maxUses !== null && dbCoupon.usedCount >= dbCoupon.maxUses) {
    return {
      valid: false,
      code,
      discountAmount: 0,
      message: "ظرفیت استفاده از این کد تخفیف تکمیل شده است",
    };
  }

  if (subtotal < dbCoupon.minOrderAmount) {
    return {
      valid: false,
      code,
      discountAmount: 0,
      message: `حداقل مبلغ سبد خرید برای این کد ${dbCoupon.minOrderAmount.toLocaleString("fa-IR")} تومان است`,
    };
  }

  if (dbCoupon.firstOrderOnly && user) {
    const addresses = await db.address.findMany({
      where: { userId: user.id },
      select: { phone: true },
    });
    const userPhones = Array.from(
      new Set([user.phone, ...addresses.map((a) => a.phone)])
    );
    const previousOrdersCount = await db.order.count({
      where: {
        status: { not: "cancelled" },
        OR: [{ userId: user.id }, { phone: { in: userPhones } }],
      },
    });
    if (previousOrdersCount > 0) {
      return {
        valid: false,
        code,
        discountAmount: 0,
        message: "این کد تخفیف فقط مخصوص خرید اول است",
      };
    }
  }

  const rawDiscount =
    dbCoupon.type === "percent"
      ? Math.round((subtotal * Math.min(100, Math.max(0, dbCoupon.value))) / 100)
      : Math.max(0, dbCoupon.value);

  const discountAmount = Math.min(subtotal, rawDiscount);

  return {
    valid: true,
    code: dbCoupon.code,
    discountAmount,
    discountId: dbCoupon.id,
    message: "کد تخفیف با موفقیت اعمال شد 🎉",
  };
}
