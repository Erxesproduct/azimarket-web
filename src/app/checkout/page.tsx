"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, CreditCard, ShieldCheck, Truck } from "lucide-react";
import { calculateDeliveryFee, formatMnt, STORE_CONFIG } from "@/lib/store-config";
import { useStore } from "@/lib/store-context";

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, cartSubtotal, placeOrder } = useStore();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [district, setDistrict] = useState("Сүхбаатар дүүрэг");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [zoneId, setZoneId] = useState(STORE_CONFIG.deliveryZones[0].id);
  const [paymentMethod, setPaymentMethod] = useState<"bank_transfer" | "qpay_pending">("bank_transfer");
  const [error, setError] = useState<string | null>(null);

  const selectedZone =
    STORE_CONFIG.deliveryZones.find((z) => z.id === zoneId) || STORE_CONFIG.deliveryZones[0];
  const deliveryFee = calculateDeliveryFee(zoneId, cartSubtotal);
  const total = cartSubtotal + deliveryFee;

  if (cart.length === 0) {
    return (
      <section className="az-section">
        <div className="az-container">
          <div className="az-card" style={{ textAlign: "center", padding: "54px 20px" }}>
            <h1 style={{ margin: "0 0 8px", fontSize: 22 }}>Сагс хоосон байна</h1>
            <p style={{ margin: "0 0 20px", color: "var(--ink-muted)" }}>
              Захиалга өгөхийн өмнө сагсандаа бүтээгдэхүүн нэмнэ үү.
            </p>
            <Link href="/products" className="az-btn az-btn-primary">
              Бүтээгдэхүүн сонгох
            </Link>
          </div>
        </div>
      </section>
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError("Хүлээн авагчийн нэр болон утасны дугаараа оруулна уу.");
      return;
    }
    if (!selectedZone.isPickup && !address.trim()) {
      setError("Хүргэлтийн дэлгэрэнгүй хаягаа оруулна уу.");
      return;
    }
    setError(null);

    const order = placeOrder({
      paymentMethod,
      deliveryZoneId: selectedZone.id,
      deliveryZoneName: selectedZone.title,
      deliveryFee,
      subtotal: cartSubtotal,
      total,
      customer: {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        district: selectedZone.isPickup ? "4 зам салбар" : district,
        address: selectedZone.isPickup
          ? "4 зам салбараас өөрөө очиж авна"
          : `${district}, ${address.trim()}`,
        notes: notes.trim() || undefined,
      },
      items: cart,
    });

    router.push(`/orders?new=${encodeURIComponent(order.orderNumber)}`);
  }

  return (
    <section className="az-section">
      <div className="az-container">
        <div className="az-section-head">
          <div>
            <div className="az-eyebrow">CHECKOUT · ЗАХИАЛГА БАТАЛГААЖУУЛАХ</div>
            <h1 className="az-section-title">Хүргэлтийн мэдээлэл ба төлбөр</h1>
          </div>
          <Link href="/cart" className="az-link-more">
            ← Сагс руу буцах
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="az-checkout-grid">
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* 1. Delivery Zone */}
            <div className="az-card">
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                <Truck size={19} color="var(--jp-red)" />
                <h2 style={{ margin: 0, fontSize: 18 }}>1. Хүргэлтийн бүс сонгох</h2>
              </div>
              <div style={{ display: "grid", gap: 10 }}>
                {STORE_CONFIG.deliveryZones.map((zone) => {
                  const fee = calculateDeliveryFee(zone.id, cartSubtotal);
                  const active = zone.id === zoneId;
                  return (
                    <label
                      key={zone.id}
                      style={{
                        display: "flex",
                        gap: 12,
                        alignItems: "flex-start",
                        padding: 14,
                        borderRadius: 14,
                        border: `1.5px solid ${active ? "var(--jp-red)" : "var(--border)"}`,
                        background: active ? "#fdf3f0" : "var(--cream)",
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="radio"
                        name="deliveryZone"
                        checked={active}
                        onChange={() => setZoneId(zone.id)}
                        style={{ marginTop: 4 }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                          <strong style={{ fontSize: 14.5 }}>{zone.title}</strong>
                          <strong style={{ color: "var(--jp-red)" }}>
                            {fee === 0 ? "Үнэгүй" : formatMnt(fee)}
                          </strong>
                        </div>
                        <div style={{ fontSize: 12.5, color: "var(--ink-muted)", marginTop: 3 }}>
                          {zone.coverage}
                        </div>
                        <div style={{ fontSize: 12, color: "var(--matcha-dark)", fontWeight: 600, marginTop: 2 }}>
                          ⏱ {zone.eta}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 2. Customer Info */}
            <div className="az-card">
              <h2 style={{ margin: "0 0 14px", fontSize: 18 }}>2. Хүлээн авагчийн мэдээлэл</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                <div>
                  <label htmlFor="az-name" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                    Овог, нэр *
                  </label>
                  <input
                    id="az-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ж: Б. Мөнхтэнгэр"
                    className="az-input"
                  />
                </div>
                <div>
                  <label htmlFor="az-phone" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                    Утасны дугаар *
                  </label>
                  <input
                    id="az-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="88001122"
                    className="az-input"
                  />
                </div>
              </div>

              <div style={{ marginTop: 14 }}>
                <label htmlFor="az-email" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                  Имэйл (заавал биш — баримт хүлээн авах)
                </label>
                <input
                  id="az-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="az-input"
                />
              </div>

              {!selectedZone.isPickup && (
                <div style={{ display: "grid", gap: 14, marginTop: 14 }}>
                  <div>
                    <label htmlFor="az-district" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                      Дүүрэг
                    </label>
                    <select
                      id="az-district"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="az-select"
                    >
                      <option value="Сүхбаатар дүүрэг">Сүхбаатар дүүрэг</option>
                      <option value="Хан-Уул дүүрэг">Хан-Уул дүүрэг</option>
                      <option value="Баянзүрх дүүрэг">Баянзүрх дүүрэг</option>
                      <option value="Баянгол дүүрэг">Баянгол дүүрэг</option>
                      <option value="Чингэлтэй дүүрэг">Чингэлтэй дүүрэг</option>
                      <option value="Сонгинохайрхан дүүрэг">Сонгинохайрхан дүүрэг</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="az-address" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                      Дэлгэрэнгүй хаяг (хороо, байр, орц, давхар, тоот) *
                    </label>
                    <textarea
                      id="az-address"
                      rows={3}
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Ж: 15-р хороо, Тара Центрийн зүүн талд, 12-р байр, 2-р орц, 45 тоот"
                      className="az-textarea"
                    />
                  </div>
                </div>
              )}

              <div style={{ marginTop: 14 }}>
                <label htmlFor="az-notes" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                  Нэмэлт тэмдэглэл
                </label>
                <input
                  id="az-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ж: Хүргэхээс өмнө залгаарай"
                  className="az-input"
                />
              </div>
            </div>

            {/* 3. Payment Method */}
            <div className="az-card">
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                <CreditCard size={19} color="var(--jp-red)" />
                <h2 style={{ margin: 0, fontSize: 18 }}>3. Төлбөрийн хэлбэр</h2>
              </div>

              <div style={{ display: "grid", gap: 10 }}>
                <label
                  style={{
                    display: "flex",
                    gap: 12,
                    padding: 14,
                    borderRadius: 14,
                    border: `1.5px solid ${paymentMethod === "bank_transfer" ? "var(--jp-red)" : "var(--border)"}`,
                    background: paymentMethod === "bank_transfer" ? "#fdf3f0" : "var(--cream)",
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "bank_transfer"}
                    onChange={() => setPaymentMethod("bank_transfer")}
                    style={{ marginTop: 4 }}
                  />
                  <div>
                    <strong>Дансаар шилжүүлэх ({STORE_CONFIG.bankTransfer.bankName})</strong>
                    <div style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 4 }}>
                      Данс: <strong>{STORE_CONFIG.bankTransfer.accountNumber}</strong> ·{" "}
                      {STORE_CONFIG.bankTransfer.accountHolder}
                      <br />
                      Гүйлгээний утга: Утасны дугаар болон захиалгын дугаар
                    </div>
                  </div>
                </label>

                <label
                  style={{
                    display: "flex",
                    gap: 12,
                    padding: 14,
                    borderRadius: 14,
                    border: `1.5px solid ${paymentMethod === "qpay_pending" ? "var(--jp-red)" : "var(--border)"}`,
                    background: paymentMethod === "qpay_pending" ? "#fdf3f0" : "var(--cream)",
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "qpay_pending"}
                    onChange={() => setPaymentMethod("qpay_pending")}
                    style={{ marginTop: 4 }}
                  />
                  <div>
                    <strong>QPay QR төлбөр (erxes 3.0 холболт хийгдэж байгаа)</strong>
                    <div style={{ fontSize: 12.5, color: "var(--ink-muted)", marginTop: 4 }}>
                      QPay merchant тохиргоо erxes 3.0 админ дээр идэвхжтэл захиалга &ldquo;Төлбөр
                      хүлээгдэж байна&rdquo; төлөвтэй бүртгэгдэж, дансны мэдээллээр баталгаажуулах боломжтой.
                    </div>
                  </div>
                </label>
              </div>

              <div
                style={{
                  marginTop: 14,
                  padding: 12,
                  borderRadius: 12,
                  background: "var(--matcha-soft)",
                  border: "1px solid #cdd8b7",
                  fontSize: 12.5,
                  color: "var(--matcha-dark)",
                  display: "flex",
                  gap: 8,
                  alignItems: "flex-start",
                }}
              >
                <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  НӨАТ-ын eBarimt баримт нь erxes 3.0 PosAPI тохиргоо холбогдсоны дараа төлбөр
                  баталгаажсан захиалга бүрд автоматаар үүснэ.
                </span>
              </div>
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="az-card" style={{ position: "sticky", top: 94 }}>
            <h2 style={{ margin: "0 0 14px", fontSize: 18 }}>Захиалгын жагсаалт ({cart.length})</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16, maxHeight: 300, overflowY: "auto" }}>
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId || "base"}`}
                  style={{ display: "flex", alignItems: "center", gap: 10 }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{
                      width: 48,
                      height: 48,
                      objectFit: "contain",
                      background: "#ffffff",
                      borderRadius: 10,
                      border: "1px solid var(--border)",
                      padding: 3,
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.3 }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                      {item.quantity} × {formatMnt(item.price)}
                    </div>
                  </div>
                  <strong style={{ fontSize: 13.5 }}>{formatMnt(item.price * item.quantity)}</strong>
                </div>
              ))}
            </div>

            <div
              style={{
                borderTop: "1px dashed var(--border-strong)",
                paddingTop: 14,
                display: "grid",
                gap: 8,
                fontSize: 14,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--ink-muted)" }}>Барааны нийт дүн</span>
                <strong>{formatMnt(cartSubtotal)}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--ink-muted)" }}>Хүргэлт ({selectedZone.title})</span>
                <strong>{deliveryFee === 0 ? "Үнэгүй" : formatMnt(deliveryFee)}</strong>
              </div>
              <div
                style={{
                  borderTop: "1px solid var(--border)",
                  paddingTop: 12,
                  marginTop: 4,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                }}
              >
                <span style={{ fontWeight: 800, fontSize: 15 }}>Нийт төлөх</span>
                <strong style={{ fontSize: 23, color: "var(--jp-red)" }}>{formatMnt(total)}</strong>
              </div>
            </div>

            {error && (
              <div
                style={{
                  marginTop: 14,
                  padding: "10px 12px",
                  borderRadius: 12,
                  background: "#fdecec",
                  color: "var(--deep-red)",
                  fontSize: 13,
                  fontWeight: 700,
                  display: "flex",
                  gap: 8,
                  alignItems: "center",
                }}
              >
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="az-btn az-btn-primary"
              style={{ width: "100%", marginTop: 18 }}
            >
              <CheckCircle2 size={17} />
              Захиалга бүртгүүлэх
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
