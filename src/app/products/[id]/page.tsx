import React from "react";
import { notFound } from "next/navigation";
import { getCategoryById, getProductById, getProducts, getRelatedProducts } from "@/lib/catalog";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export function generateStaticParams() {
  return getProducts().map((p) => ({ id: String(p.id) }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = getProductById(Number(id));
  if (!product) return { title: "Бүтээгдэхүүн олдсонгүй | AZI MARKET" };
  return {
    title: `${product.name} | AZI MARKET`,
    description: product.description || `${product.name} — Ази маркет Япон бүтээгдэхүүн.`,
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = getProductById(Number(id));
  if (!product) notFound();

  const related = getRelatedProducts(product, 8);
  const categoryNames = product.categoryIds
    .map((cid) => getCategoryById(cid))
    .filter((c): c is { id: number; name: string; parentId?: number } => Boolean(c));

  return (
    <ProductDetailClient
      product={product}
      related={related}
      categoryNames={categoryNames}
    />
  );
}
