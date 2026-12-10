"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { getProducts } from "@/lib/catalog";
import { useStore } from "@/lib/store-context";
import { ProductCard } from "@/components/ProductCard";

export default function WishlistPage() {
  const { wishlist } = useStore();
  const products = useMemo(() => getProducts(), []);
  const saved = useMemo(
    () => products.filter((p) => wishlist.includes(p.id)),
    [products, wishlist]
  );

  return (
    <section className="az-section">
      <div className="az-container">
        <div className="az-section-head">
          <div>
            <div className="az-eyebrow">SAVED TREASURES · ХАДГАЛСАН БҮТЭЭГДЭХҮҮН</div>
            <h1 className="az-section-title">Хадгалсан жагсаалт ({saved.length})</h1>
          </div>
          <Link href="/products" className="az-link-more">
            Бүх бүтээгдэхүүн →
          </Link>
        </div>

        {saved.length === 0 ? (
          <div className="az-card" style={{ textAlign: "center", padding: "54px 20px" }}>
            <Heart size={42} color="var(--kraft)" style={{ margin: "0 auto 12px" }} />
            <h2 style={{ margin: "0 0 8px", fontSize: 20 }}>Хадгалсан бүтээгдэхүүн байхгүй байна</h2>
            <p style={{ margin: "0 0 20px", color: "var(--ink-muted)" }}>
              Таалагдсан Япон амттан, гоймон, матча бүтээгдэхүүнүүдээ зүрхэн дээр дарж хадгалаарай.
            </p>
            <Link href="/products" className="az-btn az-btn-primary">
              Бүтээгдэхүүн үзэх
            </Link>
          </div>
        ) : (
          <div className="az-product-grid">
            {saved.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
