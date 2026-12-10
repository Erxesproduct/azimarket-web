"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  ZoomIn,
  X,
} from "lucide-react";
import type { Product } from "@/lib/types";
import { formatMnt, STORE_CONFIG } from "@/lib/store-config";
import { useStore } from "@/lib/store-context";
import { ProductCard } from "./ProductCard";

interface ProductDetailClientProps {
  product: Product;
  related: Product[];
  categoryNames: { id: number; name: string }[];
}

export function ProductDetailClient({
  product,
  related,
  categoryNames,
}: ProductDetailClientProps) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const images = product.images.length > 0 ? product.images : [product.thumbnail || "/images/hero-azimarket.webp"];

  const [activeImage, setActiveImage] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0]?.id || "");
  const [qty, setQty] = useState(1);
  const [zoomOpen, setZoomOpen] = useState(false);

  const selectedVariant = product.variants.find((v) => v.id === selectedVariantId);
  const activePrice = selectedVariant ? selectedVariant.price : product.price;
  const activeStock = selectedVariant ? selectedVariant.inStock : product.inStock;
  const wishlisted = isWishlisted(product.id);

  function handleAdd() {
    addToCart(
      product,
      qty,
      selectedVariant
        ? { id: selectedVariant.id, name: selectedVariant.name, price: selectedVariant.price }
        : undefined
    );
  }

  return (
    <div className="az-section">
      <div className="az-container">
        {/* Breadcrumb */}
        <nav
          aria-label="Замчлал"
          style={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 8,
            fontSize: 13,
            color: "var(--ink-muted)",
            marginBottom: 20,
          }}
        >
          <Link href="/">Нүүр</Link>
          <span>/</span>
          <Link href="/products">Бүтээгдэхүүн</Link>
          {categoryNames[0] && (
            <>
              <span>/</span>
              <Link href={`/products?category=${categoryNames[0].id}`}>
                {categoryNames[0].name.split("/")[0].trim()}
              </Link>
            </>
          )}
          <span>/</span>
          <span style={{ color: "var(--charcoal)", fontWeight: 700 }}>{product.name}</span>
        </nav>

        <div className="az-pdp-grid">
          {/* Gallery */}
          <div>
            <div className="az-pdp-stage">
              <img
                src={images[activeImage] || images[0]}
                alt={product.name}
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
              <button
                type="button"
                className="az-icon-btn"
                aria-label="Зураг томруулах"
                onClick={() => setZoomOpen(true)}
                style={{ position: "absolute", bottom: 14, right: 14 }}
              >
                <ZoomIn size={17} />
              </button>
            </div>

            {images.length > 1 && (
              <div className="az-pdp-thumbs">
                {images.map((img, idx) => (
                  <button
                    key={img}
                    type="button"
                    className={`az-pdp-thumb ${idx === activeImage ? "active" : ""}`}
                    onClick={() => setActiveImage(idx)}
                  >
                    <img
                      src={img}
                      alt={`${product.name} — зураг ${idx + 1}`}
                      style={{ width: "100%", height: "100%", objectFit: "contain" }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info & Purchase Panel */}
          <div className="az-card">
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
              {product.brandName && (
                <Link
                  href={`/products?brand=${encodeURIComponent(product.brandName)}`}
                  className="az-stamp-jp"
                >
                  {product.brandName}
                </Link>
              )}
              {product.discountPercent > 0 && (
                <span className="az-pill az-pill-sale">-{product.discountPercent}% ХЯМДРАЛ</span>
              )}
              <span
                className="az-pill"
                style={{
                  background: activeStock ? "var(--matcha-soft)" : "#ece5da",
                  color: activeStock ? "var(--matcha-dark)" : "#6f6559",
                }}
              >
                {activeStock ? "Бэлэн байгаа" : "Түр дууссан"}
              </span>
            </div>

            <h1
              style={{
                fontFamily: "var(--font-serif-cyr)",
                fontSize: "clamp(24px, 2.8vw, 32px)",
                lineHeight: 1.2,
                margin: "0 0 8px",
              }}
            >
              {product.name}
            </h1>

            <div style={{ fontSize: 12.5, color: "var(--ink-muted)", marginBottom: 16 }}>
              Код: <strong>{product.sku}</strong>
            </div>

            <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 20 }}>
              <strong style={{ fontSize: 30, color: "var(--jp-red)" }}>{formatMnt(activePrice)}</strong>
              {product.compareAtPrice && product.compareAtPrice > activePrice && (
                <span style={{ fontSize: 17, color: "#968b7d", textDecoration: "line-through" }}>
                  {formatMnt(product.compareAtPrice)}
                </span>
              )}
            </div>

            {/* Variants if any */}
            {product.variants.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 12.5, fontWeight: 800, marginBottom: 8 }}>Сонголт:</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      style={{
                        padding: "8px 14px",
                        borderRadius: 12,
                        border: `1.5px solid ${v.id === selectedVariantId ? "var(--jp-red)" : "var(--border-strong)"}`,
                        background: v.id === selectedVariantId ? "#fdf0ed" : "#ffffff",
                        fontWeight: 700,
                        fontSize: 13,
                      }}
                    >
                      {v.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity + CTA */}
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginBottom: 20 }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "8px 14px",
                  borderRadius: 999,
                  border: "1px solid var(--border-strong)",
                  background: "var(--cream)",
                }}
              >
                <button
                  type="button"
                  aria-label="Тоо багасгах"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  style={{ border: 0, background: "transparent" }}
                >
                  <Minus size={15} />
                </button>
                <span style={{ fontWeight: 800, minWidth: 20, textAlign: "center" }}>{qty}</span>
                <button
                  type="button"
                  aria-label="Тоо нэмэх"
                  onClick={() => setQty((q) => q + 1)}
                  style={{ border: 0, background: "transparent" }}
                >
                  <Plus size={15} />
                </button>
              </div>

              <button
                type="button"
                className="az-btn az-btn-primary"
                disabled={!activeStock}
                onClick={handleAdd}
                style={{ flex: 1, minWidth: 190 }}
              >
                <ShoppingBag size={17} />
                {activeStock ? "Сагсанд нэмэх" : "Түр дууссан"}
              </button>

              <button
                type="button"
                className={`az-icon-btn ${wishlisted ? "active" : ""}`}
                aria-label="Хадгалах"
                onClick={() => toggleWishlist(product.id)}
                style={{ width: 46, height: 46 }}
              >
                <Heart size={18} fill={wishlisted ? "currentColor" : "none"} />
              </button>
            </div>

            {/* Description */}
            {product.description && (
              <div
                style={{
                  padding: "16px 0",
                  borderTop: "1px dashed var(--border-strong)",
                  marginBottom: 16,
                }}
              >
                <div style={{ fontSize: 12.5, fontWeight: 800, marginBottom: 6, color: "var(--ink-muted)" }}>
                  БҮТЭЭГДЭХҮҮНИЙ ТАЙЛБАР
                </div>
                <p style={{ margin: 0, whiteSpace: "pre-line", fontSize: 14.5, lineHeight: 1.65 }}>
                  {product.description}
                </p>
              </div>
            )}

            {/* Delivery & Authenticity Trust Box */}
            <div
              style={{
                background: "var(--cream)",
                border: "1px solid var(--border)",
                borderRadius: 16,
                padding: 16,
                display: "flex",
                flexDirection: "column",
                gap: 10,
                fontSize: 13.5,
              }}
            >
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <Truck size={18} color="var(--jp-red)" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>УБ хот дотор хүргэлт 8,000₮</strong> (299,999₮-с дээш үнэгүй · 4 зам салбараас 0₮).
                  <div style={{ fontSize: 12.5, color: "var(--ink-muted)", marginTop: 2 }}>
                    {STORE_CONFIG.deliverySchedule.summaryMn}
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <ShieldCheck size={18} color="var(--matcha-dark)" style={{ flexShrink: 0 }} />
                <span>1999 оноос хойш Японоос шууд импортолсон баталгаат бүтээгдэхүүн.</span>
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <CheckCircle2 size={18} color="var(--kraft-dark)" style={{ flexShrink: 0 }} />
                <span>Асууж лавлах утас: {STORE_CONFIG.phones.join(" · ")}</span>
              </div>
            </div>
          </div>
        </div>

        {/* DISCOVER MORE FROM JAPAN */}
        {related.length > 0 && (
          <section style={{ marginTop: 56 }}>
            <div className="az-section-head">
              <div>
                <div className="az-eyebrow">
                  <Sparkles size={13} />
                  DISCOVER MORE FROM JAPAN · ЯПОНООС НЭМЖ НЭЭГЭЭРЭЙ
                </div>
                <h2 className="az-section-title">Танд таалагдаж болох Япон бүтээгдэхүүнүүд</h2>
              </div>
              <Link href="/products" className="az-link-more">
                Бүгдийг үзэх →
              </Link>
            </div>

            <div className="az-product-grid">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Lightbox Zoom */}
      {zoomOpen && (
        <div
          className="az-search-modal"
          style={{ alignItems: "center", padding: 20 }}
          onClick={() => setZoomOpen(false)}
        >
          <div
            style={{
              position: "relative",
              background: "#ffffff",
              borderRadius: 24,
              padding: 20,
              maxWidth: 760,
              width: "100%",
              maxHeight: "88vh",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="az-icon-btn"
              aria-label="Хаах"
              onClick={() => setZoomOpen(false)}
              style={{ position: "absolute", top: 14, right: 14 }}
            >
              <X size={18} />
            </button>
            <img
              src={images[activeImage] || images[0]}
              alt={product.name}
              style={{ width: "100%", maxHeight: "76vh", objectFit: "contain" }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
