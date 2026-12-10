"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { formatMnt } from "@/lib/store-config";

export default function CartPage() {
  const { cart, cartSubtotal, updateQuantity, removeFromCart, clearCart } = useStore();

  return (
    <section className="az-section">
      <div className="az-container">
        <div className="az-section-head">
          <div>
            <div className="az-eyebrow">SHOPPING BAG · ТАНЫ САГС</div>
            <h1 className="az-section-title">Сагсан дахь бүтээгдэхүүнүүд</h1>
          </div>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="az-btn az-btn-secondary az-btn-sm"
            >
              Сагс цэвэрлэх
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="az-card" style={{ textAlign: "center", padding: "60px 20px" }}>
            <ShoppingBag size={46} color="var(--kraft)" style={{ margin: "0 auto 14px" }} />
            <h2 style={{ margin: "0 0 8px", fontSize: 20 }}>Таны сагс хоосон байна</h2>
            <p style={{ margin: "0 0 22px", color: "var(--ink-muted)" }}>
              Японы амттан, гоймон, амтлагч, матча болон өдөр тутмын бүтээгдэхүүнүүдээс сонгоорой.
            </p>
            <Link href="/products" className="az-btn az-btn-primary">
              Бүтээгдэхүүн үзэх <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="az-checkout-grid">
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId || "base"}`}
                  className="az-card"
                  style={{
                    padding: 16,
                    display: "grid",
                    gridTemplateColumns: "84px minmax(0, 1fr)",
                    gap: 16,
                    alignItems: "center",
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{
                      width: 84,
                      height: 84,
                      objectFit: "contain",
                      background: "#ffffff",
                      borderRadius: 14,
                      border: "1px solid var(--border)",
                      padding: 6,
                    }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <Link
                      href={`/products/${item.productId}`}
                      style={{ fontWeight: 800, fontSize: 15, display: "block", marginBottom: 4 }}
                    >
                      {item.name}
                    </Link>
                    <div style={{ fontSize: 12.5, color: "var(--ink-muted)", marginBottom: 8 }}>
                      Нэгж үнэ: {formatMnt(item.price)} {item.variantName ? `· ${item.variantName}` : ""}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: 10,
                      }}
                    >
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 10,
                          border: "1px solid var(--border-strong)",
                          borderRadius: 999,
                          padding: "4px 10px",
                          background: "var(--cream)",
                        }}
                      >
                        <button
                          type="button"
                          aria-label="Тоо багасгах"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1, item.variantId)}
                          style={{ border: 0, background: "transparent" }}
                        >
                          <Minus size={14} />
                        </button>
                        <strong style={{ minWidth: 20, textAlign: "center" }}>{item.quantity}</strong>
                        <button
                          type="button"
                          aria-label="Тоо нэмэх"
                          onClick={() => updateQuantity(item.productId, item.quantity + 1, item.variantId)}
                          style={{ border: 0, background: "transparent" }}
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <strong style={{ fontSize: 17, color: "var(--jp-red)" }}>
                          {formatMnt(item.price * item.quantity)}
                        </strong>
                        <button
                          type="button"
                          aria-label="Устгах"
                          onClick={() => removeFromCart(item.productId, item.variantId)}
                          style={{ border: 0, background: "transparent", color: "var(--ink-muted)" }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="az-card">
              <h2 style={{ margin: "0 0 16px", fontSize: 19 }}>Захиалгын хураангуй</h2>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <span style={{ color: "var(--ink-muted)" }}>Барааны дүн</span>
                <strong>{formatMnt(cartSubtotal)}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                <span style={{ color: "var(--ink-muted)" }}>Хүргэлтийн төлбөр</span>
                <span>{cartSubtotal >= 299999 ? "0₮ (Үнэгүй)" : "8,000₮ эсвэл 0₮ (салбараас)"}</span>
              </div>
              <div
                style={{
                  borderTop: "1px dashed var(--border-strong)",
                  paddingTop: 14,
                  marginBottom: 20,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                }}
              >
                <span style={{ fontWeight: 700 }}>Төлөх дүн (урьдчилсан)</span>
                <strong style={{ fontSize: 22, color: "var(--jp-red)" }}>{formatMnt(cartSubtotal)}</strong>
              </div>

              <Link href="/checkout" className="az-btn az-btn-primary" style={{ width: "100%" }}>
                Төлбөр & Хүргэлт рүү шилжих <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
