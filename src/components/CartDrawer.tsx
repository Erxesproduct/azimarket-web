"use client";

import React from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { formatMnt } from "@/lib/store-config";

export function CartDrawer() {
  const { cart, cartCount, cartSubtotal, isCartOpen, closeCart, updateQuantity, removeFromCart } =
    useStore();

  if (!isCartOpen) return null;

  const freeThreshold = 299999;
  const remainingForFree = Math.max(0, freeThreshold - cartSubtotal);

  return (
    <div className="az-overlay" onClick={closeCart} role="dialog" aria-modal="true" aria-label="Таны сагс">
      <div className="az-drawer" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            padding: "18px 20px",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <ShoppingBag size={19} color="var(--jp-red)" />
            <strong style={{ fontSize: 16 }}>Таны сагс ({cartCount})</strong>
          </div>
          <button type="button" className="az-icon-btn" aria-label="Сагс хаах" onClick={closeCart}>
            <X size={18} />
          </button>
        </div>

        {/* Free delivery progress */}
        <div
          style={{
            padding: "12px 20px",
            background: "var(--cream)",
            borderBottom: "1px solid var(--border)",
            fontSize: 12.5,
          }}
        >
          {remainingForFree === 0 ? (
            <div style={{ color: "var(--matcha-dark)", fontWeight: 700 }}>
              ✓ Таны захиалга УБ хот дотор үнэгүй хүргэлтийн болзол хангалаа!
            </div>
          ) : (
            <div>
              Үнэгүй хүргэлт авахад <strong>{formatMnt(remainingForFree)}</strong> дутуу байна
              (эсвэл 4 зам салбараас 0₮-өөр очиж авах боломжтой).
            </div>
          )}
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: 18 }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: "center", padding: "54px 16px" }}>
              <ShoppingBag size={42} color="var(--kraft)" style={{ margin: "0 auto 12px" }} />
              <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 6 }}>
                Таны сагс хоосон байна
              </div>
              <p style={{ fontSize: 13.5, color: "var(--ink-muted)", marginBottom: 20 }}>
                Японы амттан, гоймон, амтлагч, матчагаас сонгон сагслаарай.
              </p>
              <Link href="/products" className="az-btn az-btn-primary az-btn-sm" onClick={closeCart}>
                Бүтээгдэхүүн үзэх
              </Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId || "base"}`}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "68px minmax(0, 1fr)",
                    gap: 12,
                    padding: 12,
                    borderRadius: 16,
                    background: "var(--cream)",
                    border: "1px solid var(--border)",
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{
                      width: 68,
                      height: 68,
                      objectFit: "contain",
                      background: "#ffffff",
                      borderRadius: 12,
                      padding: 4,
                    }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <Link
                      href={`/products/${item.productId}`}
                      onClick={closeCart}
                      style={{
                        fontSize: 13.5,
                        fontWeight: 700,
                        display: "block",
                        lineHeight: 1.35,
                        marginBottom: 4,
                      }}
                    >
                      {item.name}
                    </Link>
                    {item.variantName && (
                      <div style={{ fontSize: 11.5, color: "var(--ink-muted)", marginBottom: 4 }}>
                        Сонголт: {item.variantName}
                      </div>
                    )}
                    <div style={{ fontSize: 14.5, fontWeight: 800, color: "var(--jp-red)" }}>
                      {formatMnt(item.price * item.quantity)}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginTop: 8,
                      }}
                    >
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 8,
                          background: "#ffffff",
                          border: "1px solid var(--border-strong)",
                          borderRadius: 999,
                          padding: "3px 6px",
                        }}
                      >
                        <button
                          type="button"
                          aria-label="Тоо багасгах"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1, item.variantId)}
                          style={{ border: 0, background: "transparent", padding: 3 }}
                        >
                          <Minus size={13} />
                        </button>
                        <span style={{ fontSize: 13, fontWeight: 800, minWidth: 18, textAlign: "center" }}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Тоо нэмэх"
                          onClick={() => updateQuantity(item.productId, item.quantity + 1, item.variantId)}
                          style={{ border: 0, background: "transparent", padding: 3 }}
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <button
                        type="button"
                        aria-label="Устгах"
                        onClick={() => removeFromCart(item.productId, item.variantId)}
                        style={{
                          border: 0,
                          background: "transparent",
                          color: "var(--ink-muted)",
                          padding: 4,
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div
            style={{
              padding: "16px 20px 20px",
              borderTop: "1px solid var(--border)",
              background: "var(--soft-white)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 14,
              }}
            >
              <span style={{ fontSize: 14, color: "var(--ink-muted)", fontWeight: 600 }}>
                Нийт дүн (хүргэлтгүй):
              </span>
              <strong style={{ fontSize: 20 }}>{formatMnt(cartSubtotal)}</strong>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1.35fr", gap: 10 }}>
              <Link
                href="/cart"
                className="az-btn az-btn-secondary az-btn-sm"
                onClick={closeCart}
              >
                Сагс үзэх
              </Link>
              <Link
                href="/checkout"
                className="az-btn az-btn-primary az-btn-sm"
                onClick={closeCart}
              >
                Захиалга өгөх →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
