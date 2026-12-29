import { NextResponse } from "next/server";
import crypto from "crypto";
import sharp from "sharp";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { getAuthenticatedUser, isAdminAuthenticated } from "@/lib/session";
import {
  checkRateLimit,
  csrfForbiddenResponse,
  detectImageTypeFromBytes,
  getClientIp,
  rateLimitResponse,
  safeServerError,
  verifySameOrigin,
} from "@/lib/security";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10MB raw limit before WebP compression
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

async function convertToWebP(
  buffer: Buffer,
  isGif: boolean
): Promise<Buffer | null> {
  try {
    return await sharp(buffer, { animated: isGif })
      .rotate()
      .resize({
        width: 1920,
        height: 1920,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82, effort: 4 })
      .toBuffer();
  } catch {
    if (isGif) {
      try {
        return await sharp(buffer)
          .rotate()
          .resize({
            width: 1920,
            height: 1920,
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality: 82, effort: 4 })
          .toBuffer();
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function POST(req: Request) {
  try {
    if (!verifySameOrigin(req)) {
      return csrfForbiddenResponse();
    }

    const [isAdmin, user] = await Promise.all([
      isAdminAuthenticated(),
      getAuthenticatedUser(),
    ]);
    if (!isAdmin && !user) {
      return NextResponse.json(
        { error: "برای آپلود تصویر ابتدا وارد حساب کاربری خود شوید" },
        { status: 401 }
      );
    }

    const ip = getClientIp(req);
    const rate = checkRateLimit(
      `upload:${isAdmin ? "admin" : user?.id || ip}:${ip}`,
      isAdmin ? 60 : 12,
      5 * 60 * 1000
    );
    if (!rate.allowed) {
      return rateLimitResponse(rate.retryAfterSec);
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "هیچ فایلی انتخاب نشده است" },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "حجم تصویر باید بین ۱ بایت تا ۱۰ مگابایت باشد" },
        { status: 400 }
      );
    }

    if (file.type && !ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
      return NextResponse.json(
        { error: "فقط فرمت‌های تصویری JPG، PNG، WebP و GIF مجاز هستند" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const detected = detectImageTypeFromBytes(new Uint8Array(buffer));
    if (!detected) {
      return NextResponse.json(
        {
          error:
            "محتوای فایل معتبر نیست (فقط تصاویر واقعی JPG/PNG/WebP/GIF مجاز هستند)",
        },
        { status: 400 }
      );
    }

    const webpBuffer = await convertToWebP(
      buffer,
      detected.mime === "image/gif"
    );
    if (!webpBuffer) {
      return NextResponse.json(
        { error: "تصویر قابل پردازش و تبدیل به WebP نیست" },
        { status: 400 }
      );
    }

    const safeFileName = `narmi-${Date.now()}-${crypto.randomBytes(6).toString("hex")}.webp`;
    const sizeKb = Math.max(1, Math.round(webpBuffer.length / 1024));

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    // اگر تنظیمات Cloudinary در .env وجود داشت، نسخه تبدیل‌شده WebP روی فضای ابری آپلود شود
    if (cloudName && apiKey && apiSecret && cloudName !== "your_cloud_name") {
      const timestamp = Math.round(Date.now() / 1000).toString();
      const folder = "narmi-shop";
      const signatureString = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
      const signature = crypto
        .createHash("sha1")
        .update(signatureString)
        .digest("hex");

      const sanitizedBlob = new Blob([new Uint8Array(webpBuffer)], {
        type: "image/webp",
      });
      const cloudFormData = new FormData();
      cloudFormData.append("file", sanitizedBlob, safeFileName);
      cloudFormData.append("api_key", apiKey);
      cloudFormData.append("timestamp", timestamp);
      cloudFormData.append("folder", folder);
      cloudFormData.append("signature", signature);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          method: "POST",
          body: cloudFormData,
        }
      );

      const uploadData = await uploadRes.json();
      if (!uploadRes.ok) {
        console.error("Cloudinary upload failed:", uploadData?.error?.message);
        return NextResponse.json(
          { error: "خطا در آپلود تصویر روی سرور ذخیره‌سازی" },
          { status: 502 }
        );
      }

      return NextResponse.json({
        url: uploadData.secure_url,
        format: "webp",
        sizeKb,
      });
    }

    // حالت پشتیبان لوکال (اگر کلید کلودینری ست نشده باشد)
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, safeFileName), webpBuffer);

    return NextResponse.json({
      url: `/uploads/${safeFileName}`,
      format: "webp",
      sizeKb,
    });
  } catch (error: unknown) {
    return safeServerError(error, "POST /api/upload");
  }
}
