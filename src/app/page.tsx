import React, { Suspense } from "react";
import HomeClient from "@/components/home/HomeClient";
import { getStoreCatalogServer } from "@/lib/store-data";

function HomeSkeleton() {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="h-20 border-b border-[#FBDDE5] bg-[#FFF9F9]" />
      <main className="flex-1 mx-auto w-[94%] max-w-[1440px] py-8 space-y-8">
        <div className="h-72 rounded-[24px] bg-[#FFF9F9] border border-[#FBDDE5] animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-36 rounded-[20px] bg-[#FFF9F9] border border-[#FBDDE5] animate-pulse"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-80 rounded-[22px] bg-[#FFF9F9] border border-[#FBDDE5] animate-pulse"
            />
          ))}
        </div>
      </main>
    </div>
  );
}

async function HomeData() {
  const { products, categories, settings, featuredReviews, slides, sections } =
    await getStoreCatalogServer();

  return (
    <HomeClient
      products={products}
      categories={categories}
      settings={settings}
      featuredReviews={featuredReviews}
      slides={slides}
      sections={sections}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeData />
    </Suspense>
  );
}
