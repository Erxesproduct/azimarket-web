import React from "react";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { getArticles, getCategorySectionProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";

export const metadata = {
  title: "Нийтлэл & Япон жор | AZI MARKET",
  description: "Японы хоол амтлагч, жор болон соёлын талаарх Ази маркетийн нийтлэлүүд.",
};

export default function ArticlesPage() {
  const articles = getArticles();
  const pantryPicks = getCategorySectionProducts(197116, 4);

  return (
    <section className="az-section">
      <div className="az-container">
        <div className="az-section-head">
          <div>
            <div className="az-eyebrow">
              <BookOpen size={13} />
              JAPANESE RECIPES & ARTICLES · НИЙТЛЭЛ & ЖОР
            </div>
            <h1 className="az-section-title">Нийтлэл & Хоолны санаа</h1>
          </div>
          <Link href="/products?category=197116" className="az-link-more">
            Япон амтлагчууд үзэх →
          </Link>
        </div>

        <div style={{ display: "grid", gap: 24, marginBottom: 48 }}>
          {articles.map((article) => (
            <article key={article.id} className="az-card" style={{ display: "grid", gap: 20 }}>
              {article.image && (
                <img
                  src={article.image}
                  alt={article.title}
                  style={{
                    width: "100%",
                    maxHeight: 380,
                    objectFit: "cover",
                    borderRadius: 16,
                  }}
                />
              )}
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "var(--jp-red)", marginBottom: 6 }}>
                  {article.createdAt ? new Date(article.createdAt).toLocaleDateString("mn-MN") : "Ази маркет"}
                </div>
                <h2
                  style={{
                    fontFamily: "var(--font-serif-cyr)",
                    fontSize: "clamp(22px, 2.5vw, 30px)",
                    margin: "0 0 12px",
                  }}
                >
                  {article.title}
                </h2>
                <p style={{ margin: "0 0 16px", lineHeight: 1.7, color: "var(--ink-muted)" }}>
                  Японы уламжлалт гюүдон болон амтат будаатай хуурга хийхэд зориулсан жинхэнэ
                  Япон амтлагчуудыг Ази маркет 1999 оноос хойш албан ёсоор хүргэж байна. Доорх
                  амтлагчуудаас сонгон гэртээ амтат Япон хоолоо бэлтгээрэй.
                </p>
                <Link href="/products?category=197116" className="az-btn az-btn-primary az-btn-sm">
                  Амтлагчууд үзэх →
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="az-section-head">
          <div>
            <div className="az-eyebrow">PANTRY ESSENTIALS · ХОЛБОГДОХ АМТЛАГЧУУД</div>
            <h2 className="az-section-title">Гэрийн Япон хоолны шилдэг амтлагчууд</h2>
          </div>
        </div>
        <div className="az-product-grid">
          {pantryPicks.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
