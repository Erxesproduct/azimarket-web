import React from "react";
import Link from "next/link";
import { getBrands } from "@/lib/catalog";

export const metadata = {
  title: "Япон брэндүүд | AZI MARKET",
  description: "Ази маркетэд худалдаалагдаж буй Японы алдартай хүнс, амттан, амтлагчийн албан ёсны брэндүүд.",
};

export default function BrandsPage() {
  const brands = getBrands();

  return (
    <section className="az-section">
      <div className="az-container">
        <div className="az-section-head">
          <div>
            <div className="az-eyebrow">JAPANESE BRAND DISCOVERY · ЯПОН БРЭНДҮҮД</div>
            <h1 className="az-section-title">Японы алдартай брэндүүд</h1>
            <p className="az-section-sub">
              Брэнд дээр дарж тухайн брэндийн бүх бүтээгдэхүүнийг шүүж үзээрэй.
            </p>
          </div>
          <Link href="/products" className="az-link-more">
            Бүх бүтээгдэхүүн →
          </Link>
        </div>

        <div className="az-brand-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))" }}>
          {brands.map((brand) => (
            <Link
              key={brand.id}
              href={`/products?brand=${encodeURIComponent(brand.name)}`}
              className="az-brand-card"
              style={{ padding: "24px 16px" }}
            >
              <div className="az-brand-logo-box" style={{ width: 120, height: 64 }}>
                {brand.image ? (
                  <img src={brand.image} alt={brand.name} className="az-brand-logo" />
                ) : (
                  <span style={{ fontWeight: 800, fontSize: 16 }}>{brand.name}</span>
                )}
              </div>
              <div>
                <div className="az-brand-card-name" style={{ fontSize: 15 }}>
                  {brand.name}
                </div>
                <div className="az-brand-card-count">
                  {brand.count > 0 ? `${brand.count} бүтээгдэхүүн` : "Япон брэнд"}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
