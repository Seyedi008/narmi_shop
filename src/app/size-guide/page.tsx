import React from "react";
import type { Metadata } from "next";
import SizeGuideClient from "@/components/pages/SizeGuideClient";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "راهنمای انتخاب سایز و ارتباط با پشتیبانی",
  description:
    "جدول کامل راهنمای سایز لباس راحتی، لباس خواب و هودی (S تا XL) بر حسب سانتی‌متر و فرم تماس با پشتیبانی نرمی‌شاپ.",
  alternates: {
    canonical: "/size-guide",
  },
};

export default function SizeGuidePage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "خانه", url: "/" },
    { name: "راهنمای سایز", url: "/size-guide" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <SizeGuideClient />
    </>
  );
}
