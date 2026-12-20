import type { Metadata } from "next";
import { Vazirmatn, Quicksand } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import MiniCartDrawer from "@/components/cart/MiniCartDrawer";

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

export const metadata: Metadata = {
  title: "نرمی شاپ | فروشگاه لباس‌های راحتی دخترانه و زنانه",
  description:
    "نرمی و راحتی واقعی در خانه با ست‌های راحتی، لباس خواب، هودی و پاپوش‌های لطیف",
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