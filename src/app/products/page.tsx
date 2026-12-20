import React, { Suspense } from "react";
import ProductsClient from "@/components/product/ProductsClient";
import { getStoreCatalogServer } from "@/lib/store-data";

function ProductsSkeleton() {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="h-20 border-b border-[#FBDDE5] bg-[#FFF9F9]" />
      <main className="flex-1 mx-auto w-[94%] max-w-[1440px] py-8 space-y-6">
        <div className="h-28 rounded-[20px] bg-[#FFF9F9] border border-[#FBDDE5] animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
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

async function ProductsData() {
  const { products, categories } = await getStoreCatalogServer();
  return (
    <ProductsClient
      initialProducts={products}
      initialCategories={categories}
    />
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsSkeleton />}>
      <ProductsData />
    </Suspense>
  );
}
