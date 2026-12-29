const MAX_CLIENT_DIMENSION = 1920;

async function convertFileToWebPInBrowser(file: File): Promise<File> {
  if (typeof window === "undefined") return file;

  const mime = file.type.toLowerCase();
  if (mime === "image/gif" || !mime.startsWith("image/")) {
    return file;
  }

  let objectUrl: string | null = null;
  try {
    let sourceWidth = 0;
    let sourceHeight = 0;
    let drawSource: CanvasImageSource | null = null;
    let bitmap: ImageBitmap | null = null;

    if (typeof createImageBitmap === "function") {
      bitmap = await createImageBitmap(file);
      sourceWidth = bitmap.width;
      sourceHeight = bitmap.height;
      drawSource = bitmap;
    } else {
      objectUrl = URL.createObjectURL(file);
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("image load failed"));
        el.src = objectUrl as string;
      });
      sourceWidth = img.naturalWidth;
      sourceHeight = img.naturalHeight;
      drawSource = img;
    }

    if (!drawSource || sourceWidth <= 0 || sourceHeight <= 0) {
      bitmap?.close();
      return file;
    }

    const scale = Math.min(
      1,
      MAX_CLIENT_DIMENSION / Math.max(sourceWidth, sourceHeight)
    );
    const targetWidth = Math.max(1, Math.round(sourceWidth * scale));
    const targetHeight = Math.max(1, Math.round(sourceHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap?.close();
      return file;
    }

    ctx.drawImage(drawSource, 0, 0, targetWidth, targetHeight);
    bitmap?.close();

    const webpBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/webp", 0.85)
    );

    if (!webpBlob || webpBlob.size === 0 || webpBlob.type !== "image/webp") {
      return file;
    }

    if (mime === "image/webp" && webpBlob.size >= file.size && scale === 1) {
      return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
    return new File([webpBlob], `${baseName}.webp`, { type: "image/webp" });
  } catch {
    return file;
  } finally {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }
}

export async function uploadImageAsWebP(file: File): Promise<{
  ok: boolean;
  url?: string;
  sizeKb?: number;
  error?: string;
}> {
  try {
    const preparedFile = await convertFileToWebPInBrowser(file);
    const formData = new FormData();
    formData.append("file", preparedFile);

    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.url) {
      return {
        ok: true,
        url: data.url,
        sizeKb: typeof data.sizeKb === "number" ? data.sizeKb : undefined,
      };
    }

    return {
      ok: false,
      error: data?.error || "خطا در آپلود تصویر",
    };
  } catch {
    return {
      ok: false,
      error: "خطا در ارتباط با سرور هنگام آپلود تصویر",
    };
  }
}
