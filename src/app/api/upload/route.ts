import { NextResponse } from "next/server";
import crypto from "crypto";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "هیچ فایلی انتخاب نشده است" },
        { status: 400 }
      );
    }

    if (!file.type || !file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "فقط فایل‌های تصویری مجاز هستند" },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "حجم تصویر نباید بیشتر از ۵ مگابایت باشد" },
        { status: 400 }
      );
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    // اگر تنظیمات Cloudinary در .env وجود داشت، روی فضای ابری آپلود شود (سازگار با Vercel)
    if (cloudName && apiKey && apiSecret && cloudName !== "your_cloud_name") {
      const timestamp = Math.round(Date.now() / 1000).toString();
      const folder = "narmi-shop";
      const signatureString = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
      const signature = crypto
        .createHash("sha1")
        .update(signatureString)
        .digest("hex");

      const cloudFormData = new FormData();
      cloudFormData.append("file", file);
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
        throw new Error(uploadData.error?.message || "خطا در آپلود به کلودینری");
      }

      return NextResponse.json({ url: uploadData.secure_url });
    }

    // حالت پشتیبان لوکال (اگر کلید کلودینری ست نشده باشد)
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    const ext = path.extname(file.name) || ".webp";
    const fileName = `narmi-${Date.now()}${ext}`;
    await writeFile(path.join(uploadDir, fileName), buffer);

    return NextResponse.json({ url: `/uploads/${fileName}` });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "خطا در آپلود تصویر";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
