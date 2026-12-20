import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function toPersianDigits(num: number | string): string {
  const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return num.toString().replace(/\d/g, (x) => persianDigits[parseInt(x)]);
}

export function normalizeDigits(input: string): string {
  const persian = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  const arabic = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  let out = input;
  for (let i = 0; i < 10; i++) {
    out = out.replaceAll(persian[i], String(i)).replaceAll(arabic[i], String(i));
  }
  return out;
}

export function formatPrice(price: number): string {
  const formatted = price.toLocaleString("en-US");
  return `${toPersianDigits(formatted)} تومان`;
}

export function formatPersianDate(dateInput: string | Date): string {
  try {
    const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return "";
  }
}

export function validateUsername(raw: string): string | null {
  if (!raw || raw.length === 0) {
    return "نام کاربری الزامی است";
  }
  if (/\s/.test(raw)) {
    return "نام کاربری نباید شامل فاصله (اسپیس) باشد";
  }
  if (/[^\x00-\x7F]/.test(raw)) {
    return "نام کاربری باید فقط با حروف و کاراکترهای انگلیسی نوشته شود";
  }
  if (!/^[a-zA-Z]/.test(raw)) {
    return "نام کاربری باید با یک حرف انگلیسی شروع شود";
  }
  if (!/^[a-zA-Z][a-zA-Z0-9._]*$/.test(raw)) {
    return "نام کاربری فقط می‌تواند شامل حروف انگلیسی، اعداد، نقطه (.) و زیرخط (_) باشد";
  }
  if (raw.length < 3 || raw.length > 30) {
    return "نام کاربری باید بین ۳ تا ۳۰ کاراکتر باشد";
  }
  return null;
}

export function isValidIranPhone(raw: string): boolean {
  const clean = normalizeDigits(raw.trim());
  return /^09\d{9}$/.test(clean);
}

export function isValidPostalCode(raw: string): boolean {
  const clean = normalizeDigits(raw.trim());
  return /^\d{10}$/.test(clean);
}