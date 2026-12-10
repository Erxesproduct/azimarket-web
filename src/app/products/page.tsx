import React, { Suspense } from "react";
import { CatalogBrowser } from "@/components/CatalogBrowser";

export const metadata = {
  title: "Бүх бүтээгдэхүүн | AZI MARKET",
  description: "Ази маркетийн Японоос шууд импортолсон 310 гаруй амттан, гоймон, амтлагч, цай, кофе болон ахуйн бүтээгдэхүүн.",
};

export default function ProductsPage() {
  return (
    <section className="az-section">
      <div className="az-container">
        <div className="az-section-head" style={{ marginBottom: 18 }}>
          <div>
            <div className="az-eyebrow">JAPANESE MARKET CATALOG · ЯПОН БҮТЭЭГДЭХҮҮНИЙ КАТАЛОГ</div>
            <h1 className="az-section-title">Бүх бүтээгдэхүүн</h1>
          </div>
        </div>
        <Suspense fallback={<div className="az-card">Каталог ачааллаж байна...</div>}>
          <CatalogBrowser />
        </Suspense>
      </div>
    </section>
  );
}
