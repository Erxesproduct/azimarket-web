"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { getProducts } from "@/lib/catalog";
import { formatMnt } from "@/lib/store-config";
import { useStore } from "@/lib/store-context";

const QUICK_TERMS = ["Pocky", "Matcha", "Рамен", "Kewpie", "Мисо", "Карри", "Шоколад", "Отафүкү"];

export function SearchOverlay() {
  const { isSearchOpen, closeSearch } = useStore();
  const [query, setQuery] = useState("");
  const products = useMemo(() => getProducts(), []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.filter((p) => p.isBestseller && p.inStock).slice(0, 8);
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brandName.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [products, query]);

  if (!isSearchOpen) return null;

  return (
    <div
      className="az-search-modal"
      onClick={closeSearch}
      role="dialog"
      aria-modal="true"
      aria-label="Бүтээгдэхүүн хайх"
    >
      <div className="az-search-box" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "16px 18px",
            borderBottom: "1px solid var(--border)",
          }}
        >
          <Search size={19} color="var(--jp-red)" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Амттан, рамен, матча, Kewpie, Kikkoman гэх мэтээр хайх..."
            style={{
              flex: 1,
              border: 0,
              outline: "none",
              background: "transparent",
              fontSize: 15,
            }}
          />
          <button type="button" className="az-icon-btn" aria-label="Хаах" onClick={closeSearch}>
            <X size={17} />
          </button>
        </div>

        <div
          style={{
            padding: "12px 18px",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            flexWrap: "wrap",
            gap: 7,
            background: "var(--cream)",
          }}
        >
          {QUICK_TERMS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              style={{
                padding: "4px 11px",
                borderRadius: 999,
                border: "1px solid var(--border-strong)",
                background: "var(--soft-white)",
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {term}
            </button>
          ))}
        </div>

        <div style={{ overflowY: "auto", padding: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-muted)", marginBottom: 10 }}>
            {query.trim() ? `Илэрц (${results.length})` : "Хамгийн их хайгддаг Япон бүтээгдэхүүнүүд"}
          </div>

          {results.length === 0 ? (
            <div style={{ padding: 28, textAlign: "center", color: "var(--ink-muted)" }}>
              &ldquo;{query}&rdquo; хайлтаар бүтээгдэхүүн олдсонгүй.
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10 }}>
              {results.map((item) => (
                <Link
                  key={item.id}
                  href={`/products/${item.id}`}
                  onClick={closeSearch}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: 10,
                    borderRadius: 14,
                    border: "1px solid var(--border)",
                    background: "var(--cream)",
                  }}
                >
                  <img
                    src={item.thumbnail || "/images/hero-azimarket.webp"}
                    alt={item.name}
                    style={{
                      width: 52,
                      height: 52,
                      objectFit: "contain",
                      background: "#ffffff",
                      borderRadius: 10,
                      padding: 4,
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 12.5,
                        fontWeight: 700,
                        lineHeight: 1.3,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                      }}
                    >
                      {item.name}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "var(--jp-red)", marginTop: 3 }}>
                      {formatMnt(item.price)}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {query.trim() && (
            <div style={{ marginTop: 14, textAlign: "center" }}>
              <Link
                href={`/products?q=${encodeURIComponent(query.trim())}`}
                className="az-btn az-btn-primary az-btn-sm"
                onClick={closeSearch}
              >
                Бүх илэрцийг үзэх →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
