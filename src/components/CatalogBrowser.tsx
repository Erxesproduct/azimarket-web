"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, Search, SlidersHorizontal, X } from "lucide-react";
import { getBrands, getMainCategories, getProducts } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";

const PAGE_SIZE = 24;

export function CatalogBrowser() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialCategory = searchParams.get("category") ? Number(searchParams.get("category")) : null;
  const initialBrand = searchParams.get("brand") || "";
  const initialQuery = searchParams.get("q") || "";
  const initialSale = searchParams.get("sale") === "1";

  const [selectedCategory, setSelectedCategory] = useState<number | null>(initialCategory);
  const [selectedBrand, setSelectedBrand] = useState<string>(initialBrand);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [onlySale, setOnlySale] = useState<boolean>(initialSale);
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<string>("featured");
  const [page, setPage] = useState<number>(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL search params when navigating via Header/Drawer links
  const paramKey = searchParams.toString();
  const [prevParamKey, setPrevParamKey] = useState(paramKey);
  if (prevParamKey !== paramKey) {
    setPrevParamKey(paramKey);
    setSelectedCategory(searchParams.get("category") ? Number(searchParams.get("category")) : null);
    setSelectedBrand(searchParams.get("brand") || "");
    setSearchQuery(searchParams.get("q") || "");
    setOnlySale(searchParams.get("sale") === "1");
    setPage(1);
  }

  const products = useMemo(() => getProducts(), []);
  const categories = useMemo(() => getMainCategories(), []);
  const brands = useMemo(() => getBrands().filter((b) => b.count > 0), []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const brandLower = selectedBrand.trim().toLowerCase();

    const list = products.filter((p) => {
      if (selectedCategory !== null && !p.categoryIds.includes(selectedCategory)) {
        return false;
      }
      if (brandLower) {
        const matchesBrand =
          p.brandName.toLowerCase() === brandLower ||
          p.name.toLowerCase().includes(brandLower);
        if (!matchesBrand) return false;
      }
      if (onlySale && p.discountPercent <= 0) return false;
      if (onlyInStock && !p.inStock) return false;
      if (q) {
        const hay = `${p.name} ${p.brandName} ${p.sku} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === "discount") {
      sorted.sort((a, b) => b.discountPercent - a.discountPercent || Number(b.inStock) - Number(a.inStock));
    } else {
      sorted.sort(
        (a, b) =>
          Number(b.inStock) - Number(a.inStock) ||
          Number(b.isBestseller) - Number(a.isBestseller) ||
          b.id - a.id
      );
    }
    return sorted;
  }, [products, selectedCategory, selectedBrand, searchQuery, onlySale, onlyInStock, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function resetAll() {
    setSelectedCategory(null);
    setSelectedBrand("");
    setSearchQuery("");
    setOnlySale(false);
    setOnlyInStock(false);
    setSortBy("featured");
    setPage(1);
    router.replace("/products");
  }

  const filterSidebar = (
    <div className="az-filter-panel">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 800, fontSize: 15 }}>
          <SlidersHorizontal size={16} color="var(--jp-red)" />
          <span>Шүүлтүүр</span>
        </div>
        {(selectedCategory !== null || selectedBrand || searchQuery || onlySale || onlyInStock) && (
          <button
            type="button"
            onClick={resetAll}
            style={{
              border: 0,
              background: "transparent",
              color: "var(--jp-red)",
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            Цэвэрлэх
          </button>
        )}
      </div>

      {/* Search */}
      <div className="az-filter-group">
        <div className="az-filter-title">Хайх</div>
        <div style={{ position: "relative" }}>
          <Search
            size={15}
            style={{
              position: "absolute",
              left: 12,
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--ink-muted)",
            }}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Нэр, брэнд..."
            className="az-input"
            style={{ paddingLeft: 34, paddingTop: 9, paddingBottom: 9, fontSize: 13.5 }}
          />
        </div>
      </div>

      {/* Quick toggles */}
      <div className="az-filter-group">
        <div className="az-filter-title">Нөхцөл</div>
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 13.5,
            fontWeight: 600,
            marginBottom: 8,
            cursor: "pointer",
          }}
        >
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(e) => {
              setOnlyInStock(e.target.checked);
              setPage(1);
            }}
          />
          Зөвхөн бэлэн байгаа ({products.filter((p) => p.inStock).length})
        </label>
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 13.5,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <input
            type="checkbox"
            checked={onlySale}
            onChange={(e) => {
              setOnlySale(e.target.checked);
              setPage(1);
            }}
          />
          Хямдралтай ({products.filter((p) => p.discountPercent > 0).length})
        </label>
      </div>

      {/* Categories */}
      <div className="az-filter-group">
        <div className="az-filter-title">Ангилал</div>
        <button
          type="button"
          className={`az-filter-btn ${selectedCategory === null ? "active" : ""}`}
          onClick={() => {
            setSelectedCategory(null);
            setPage(1);
          }}
        >
          <span>Бүх ангилал</span>
          <span style={{ fontSize: 11.5, opacity: 0.7 }}>{products.length}</span>
        </button>
        {categories.map((cat) => (
          <div key={cat.id}>
            <button
              type="button"
              className={`az-filter-btn ${selectedCategory === cat.id ? "active" : ""}`}
              onClick={() => {
                setSelectedCategory(cat.id);
                setPage(1);
                setMobileFiltersOpen(false);
              }}
            >
              <span>{cat.name.split("/")[0].trim()}</span>
              <span style={{ fontSize: 11.5, opacity: 0.7 }}>{cat.count}</span>
            </button>
            {selectedCategory === cat.id && cat.children.length > 0 && (
              <div style={{ paddingLeft: 12, marginTop: 4, marginBottom: 6 }}>
                {cat.children
                  .filter((ch) => ch.count > 0)
                  .map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      className="az-filter-btn"
                      style={{ fontSize: 12.5, padding: "5px 9px" }}
                      onClick={() => {
                        setSelectedCategory(ch.id);
                        setPage(1);
                      }}
                    >
                      <span>↳ {ch.name.split("/")[0].trim()}</span>
                      <span style={{ fontSize: 11, opacity: 0.65 }}>{ch.count}</span>
                    </button>
                  ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Brands */}
      <div className="az-filter-group">
        <div className="az-filter-title">Япон брэндүүд</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {brands.map((brand) => {
            const active = selectedBrand.toLowerCase() === brand.name.toLowerCase();
            return (
              <button
                key={brand.id}
                type="button"
                onClick={() => {
                  setSelectedBrand(active ? "" : brand.name);
                  setPage(1);
                  setMobileFiltersOpen(false);
                }}
                style={{
                  padding: "5px 10px",
                  borderRadius: 999,
                  border: `1px solid ${active ? "var(--jp-red)" : "var(--border-strong)"}`,
                  background: active ? "var(--jp-red)" : "var(--cream)",
                  color: active ? "#fffcf6" : "var(--charcoal)",
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {brand.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div>
      {/* Mobile Filter Toggle & Sort Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: 20,
          padding: "14px 18px",
          background: "var(--soft-white)",
          border: "1px solid var(--border)",
          borderRadius: 18,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            className="az-btn az-btn-secondary az-btn-sm az-mobile-trigger"
            onClick={() => setMobileFiltersOpen((v) => !v)}
          >
            <Filter size={14} />
            Шүүлтүүр
          </button>
          <span style={{ fontSize: 14, fontWeight: 700 }}>
            Нийт <strong style={{ color: "var(--jp-red)" }}>{filtered.length}</strong> бүтээгдэхүүн
          </span>
          {selectedBrand && (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "4px 10px",
                borderRadius: 999,
                background: "#fdf0ed",
                color: "var(--jp-red)",
                fontSize: 12,
                fontWeight: 800,
              }}
            >
              Брэнд: {selectedBrand}
              <button
                type="button"
                aria-label="Брэнд шүүлтүүр арилгах"
                onClick={() => setSelectedBrand("")}
                style={{ border: 0, background: "transparent", padding: 0, display: "inline-flex" }}
              >
                <X size={13} />
              </button>
            </span>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <label htmlFor="az-sort-select" style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ink-muted)" }}>
            Эрэмбэлэх:
          </label>
          <select
            id="az-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="az-select"
            style={{ width: "auto", padding: "8px 12px", fontSize: 13 }}
          >
            <option value="featured">Онцлох & Бэлэн</option>
            <option value="price-asc">Үнэ: Багаас их рүү</option>
            <option value="price-desc">Үнэ: Ихээс бага руу</option>
            <option value="discount">Хямдралтай эхэндээ</option>
          </select>
        </div>
      </div>

      {mobileFiltersOpen && <div style={{ marginBottom: 18 }}>{filterSidebar}</div>}

      <div className="az-catalog-layout">
        <aside className="az-desktop-only-sidebar">{filterSidebar}</aside>

        <div>
          {pageItems.length === 0 ? (
            <div className="az-card" style={{ textAlign: "center", padding: "48px 20px" }}>
              <h3 style={{ margin: "0 0 8px", fontSize: 18 }}>Тохирох бүтээгдэхүүн олдсонгүй</h3>
              <p style={{ margin: "0 0 18px", color: "var(--ink-muted)" }}>
                Шүүлтүүрээ өөрчилж эсвэл цэвэрлээд дахин үзнэ үү.
              </p>
              <button type="button" className="az-btn az-btn-primary az-btn-sm" onClick={resetAll}>
                Бүх бүтээгдэхүүн харах
              </button>
            </div>
          ) : (
            <>
              <div className="az-product-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))" }}>
                {pageItems.map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>

              {totalPages > 1 && (
                <div
                  style={{
                    marginTop: 28,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    flexWrap: "wrap",
                  }}
                >
                  <button
                    type="button"
                    className="az-btn az-btn-secondary az-btn-sm"
                    disabled={safePage <= 1}
                    onClick={() => {
                      setPage(safePage - 1);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    ← Өмнөх
                  </button>
                  <span style={{ fontSize: 13.5, fontWeight: 700, padding: "0 10px" }}>
                    Хуудас {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    className="az-btn az-btn-secondary az-btn-sm"
                    disabled={safePage >= totalPages}
                    onClick={() => {
                      setPage(safePage + 1);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    Дараах →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 1100px) {
          .az-desktop-only-sidebar {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
