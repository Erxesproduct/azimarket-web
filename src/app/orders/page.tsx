"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Package, Printer } from "lucide-react";
import { formatMnt, STORE_CONFIG } from "@/lib/store-config";
import { useStore } from "@/lib/store-context";

function OrdersContent() {
  const searchParams = useSearchParams();
  const newOrderNumber = searchParams.get("new");
  const { orders } = useStore();

  return (
    <section className="az-section">
      <div className="az-container">
        <div className="az-section-head">
          <div>
            <div className="az-eyebrow">ORDERS & RECEIPTS · ЗАХИАЛГА & БАРИМТ</div>
            <h1 className="az-section-title">Миний захиалгууд ({orders.length})</h1>
          </div>
          <Link href="/products" className="az-link-more">
            Дахин худалдан авах →
          </Link>
        </div>

        {newOrderNumber && (
          <div
            className="az-card"
            style={{
              marginBottom: 24,
              background: "var(--matcha-soft)",
              borderColor: "#b8caa0",
              display: "flex",
              gap: 14,
              alignItems: "flex-start",
            }}
          >
            <CheckCircle2 size={24} color="var(--matcha-dark)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <h2 style={{ margin: "0 0 4px", fontSize: 18, color: "var(--matcha-dark)" }}>
                Захиалга амжилттай бүртгэгдлээ — #{newOrderNumber}
              </h2>
              <p style={{ margin: 0, fontSize: 14, color: "var(--charcoal)" }}>
                Төлбөрөө <strong>{STORE_CONFIG.bankTransfer.bankName}</strong>-ны{" "}
                <strong>{STORE_CONFIG.bankTransfer.accountNumber}</strong> ({STORE_CONFIG.bankTransfer.accountHolder})
                дансанд гүйлгээний утга дээр утасны дугаар болон <strong>{newOrderNumber}</strong> дугаараа
                бичиж шилжүүлснээр хүргэлт баталгаажна. Утас: {STORE_CONFIG.phones.join(" · ")}.
              </p>
            </div>
          </div>
        )}

        {orders.length === 0 ? (
          <div className="az-card" style={{ textAlign: "center", padding: "54px 20px" }}>
            <Package size={44} color="var(--kraft)" style={{ margin: "0 auto 12px" }} />
            <h2 style={{ margin: "0 0 8px", fontSize: 20 }}>Одоогоор бүртгэгдсэн захиалга алга</h2>
            <p style={{ margin: "0 0 20px", color: "var(--ink-muted)" }}>
              Бүтээгдэхүүнээ сагслаад захиалга өгсний дараа баримт болон хүргэлтийн явц энд харагдана.
            </p>
            <Link href="/products" className="az-btn az-btn-primary">
              Бүтээгдэхүүн үзэх
            </Link>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 20 }}>
            {orders.map((order) => {
              const statusDef =
                STORE_CONFIG.orderStatuses.find((s) => s.key === order.status) ||
                STORE_CONFIG.orderStatuses[0];

              return (
                <article key={order.orderNumber} className="az-card">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      flexWrap: "wrap",
                      gap: 12,
                      paddingBottom: 14,
                      borderBottom: "1px dashed var(--border-strong)",
                      marginBottom: 16,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 12, color: "var(--ink-muted)", fontWeight: 700 }}>
                        ЗАХИАЛГЫН ДУГААР · {new Date(order.createdAt).toLocaleString("mn-MN")}
                      </div>
                      <h2 style={{ margin: "2px 0 0", fontSize: 20 }}>#{order.orderNumber}</h2>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span
                        className="az-pill"
                        style={{ background: "#fdf0ed", color: "var(--jp-red)", padding: "6px 12px", fontSize: 12 }}
                      >
                        {statusDef.label}
                      </span>
                      <button
                        type="button"
                        className="az-btn az-btn-secondary az-btn-sm"
                        onClick={() => window.print()}
                      >
                        <Printer size={14} />
                        Хэвлэх
                      </button>
                    </div>
                  </div>

                  {/* Status Stepper */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                      gap: 8,
                      marginBottom: 18,
                    }}
                  >
                    {STORE_CONFIG.orderStatuses
                      .filter((s) => s.step > 0)
                      .map((st) => {
                        const reached = statusDef.step >= st.step;
                        return (
                          <div
                            key={st.key}
                            style={{
                              padding: "9px 11px",
                              borderRadius: 12,
                              background: reached ? "#fdf3f0" : "var(--cream)",
                              border: `1px solid ${reached ? "var(--jp-red)" : "var(--border)"}`,
                              fontSize: 12,
                              fontWeight: reached ? 800 : 600,
                              color: reached ? "var(--jp-red)" : "var(--ink-muted)",
                            }}
                          >
                            {st.step}. {st.label}
                          </div>
                        );
                      })}
                  </div>

                  {/* Customer & Items */}
                  <div className="az-checkout-grid" style={{ gap: 18 }}>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 800, color: "var(--ink-muted)", marginBottom: 8 }}>
                        БАРААНЫ БАРИМТ
                      </div>
                      <div style={{ display: "grid", gap: 8 }}>
                        {order.items.map((item) => (
                          <div
                            key={`${item.productId}-${item.variantId || "base"}`}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              gap: 12,
                              fontSize: 14,
                              padding: "8px 10px",
                              borderRadius: 10,
                              background: "var(--cream)",
                            }}
                          >
                            <span>
                              {item.name} × <strong>{item.quantity}</strong>
                            </span>
                            <strong>{formatMnt(item.price * item.quantity)}</strong>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div
                      style={{
                        padding: 16,
                        borderRadius: 16,
                        background: "var(--cream)",
                        border: "1px solid var(--border)",
                        fontSize: 13.5,
                        display: "grid",
                        gap: 6,
                      }}
                    >
                      <div>
                        Хүлээн авагч: <strong>{order.customer.name}</strong> ({order.customer.phone})
                      </div>
                      <div>
                        Хүргэлт: <strong>{order.deliveryZoneName}</strong>
                      </div>
                      <div>Хаяг: {order.customer.address}</div>
                      <div style={{ borderTop: "1px dashed var(--border-strong)", paddingTop: 8, marginTop: 4 }}>
                        Барааны дүн: <strong>{formatMnt(order.subtotal)}</strong>
                      </div>
                      <div>
                        Хүргэлтийн төлбөр:{" "}
                        <strong>{order.deliveryFee === 0 ? "Үнэгүй" : formatMnt(order.deliveryFee)}</strong>
                      </div>
                      <div style={{ fontSize: 17, fontWeight: 800, color: "var(--jp-red)" }}>
                        Нийт дүн: {formatMnt(order.total)}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="az-container az-section">Захиалгууд ачааллаж байна...</div>}>
      <OrdersContent />
    </Suspense>
  );
}
