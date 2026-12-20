import type { Metadata } from "next";
import { Vazirmatn, Quicksand } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import MiniCartDrawer from "@/components/cart/MiniCartDrawer";
import { getSiteUrl } from "@/lib/seo";

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  weight: ["400", "600", "700"],
  variable: "--font-vazirmatn",
});

const quicksand = Quicksand({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-quicksand",
});

const siteUrl = getSiteUrl();
const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "نرمی شاپ | فروشگاه لباس‌های راحتی دخترانه و زنانه",
    template: "%s | نرمی شاپ",
  },
  description:
    "نرمی و راحتی واقعی در خانه؛ خرید آنلاین ست‌های راحتی نخی، لباس خواب، هودی، دورس و پاپوش‌های لطیف دخترانه و زنانه با ارسال سریع به سراسر ایران.",
  keywords: [
    "نرمی شاپ",
    "لباس راحتی زنانه",
    "لباس راحتی دخترانه",
    "ست راحتی نخی",
    "لباس خواب زنانه",
    "هودی و دورس راحتی",
    "پاپوش خرگوشی",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "fa_IR",
    url: siteUrl,
    siteName: "نرمی شاپ | Narmi Shop",
    title: "نرمی شاپ | فروشگاه لباس‌های راحتی دخترانه و زنانه",
    description:
      "نرمی و راحتی واقعی در خانه با ست‌های راحتی، لباس خواب، هودی و پاپوش‌های لطیف",
    images: [
      {
        url: "/images/hero.jpg",
        width: 1200,
        height: 630,
        alt: "نرمی شاپ - فروشگاه لباس‌های راحتی دخترانه و زنانه",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "نرمی شاپ | فروشگاه لباس‌های راحتی دخترانه و زنانه",
    description:
      "نرمی و راحتی واقعی در خانه با ست‌های راحتی، لباس خواب، هودی و پاپوش‌های لطیف",
    images: ["/images/hero.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  ...(googleVerification
    ? { verification: { google: googleVerification } }
    : {}),
  icons: {
    icon: "/images/logo.png",
    apple: "/images/logo.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${vazirmatn.variable} ${quicksand.variable} overflow-x-hidden`}
    >
      <body className="min-h-screen w-full overflow-x-hidden bg-gradient-to-b from-[#FFF1F3] to-[#FBE3E8] font-sans text-[#5A4A50] antialiased selection:bg-[#EF7FA3] selection:text-white">
        <CartProvider>
          {children}
          <MiniCartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
