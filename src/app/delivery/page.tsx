import React from "react";
import Link from "next/link";
import { Building2, Clock, CreditCard, MapPin, Truck } from "lucide-react";
import { formatMnt, STORE_CONFIG } from "@/lib/store-config";

export const metadata = {
  title: "Хүргэлтийн бүс, тариф & төлбөр | AZI MARKET",
  description: "Улаанбаатар хот доторх хүргэлтийн бүс, тариф, 4 зам салбараас авах болон төлбөрийн нөхцөл.",
};

export default function DeliveryPage() {
  return (
    <section className="az-section">
      <div className="az-container">
        <div className="az-section-head">
          <div>
            <div className="az-eyebrow">DELIVERY ZONES & ORDER STATUSES · ХҮРГЭЛТ & ЗАХИАЛГА</div>
            <h1 className="az-section-title">Хүргэлтийн бүс, тариф ба төлбөрийн нөхцөл</h1>
            <p className="az-section-sub">
              Ази маркетийн албан ёсны хүргэлтийн нөхцөл, салбараас авах боломж болон захиалгын үе шатууд.
            </p>
          </div>
          <Link href="/products" className="az-link-more">
            Захиалга хийх →
          </Link>
        </div>

        {/* Schedule highlight */}
        <div className="az-card" style={{ marginBottom: 24, background: "#fdf6ec", borderColor: "var(--kraft)" }}>
          <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
            <Clock size={22} color="var(--jp-red)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <h2 style={{ margin: "0 0 6px", fontSize: 18 }}>Хүргэлтийн цагийн хуваарь</h2>
              <p style={{ margin: "0 0 8px", fontSize: 14.5, lineHeight: 1.65 }}>
                {STORE_CONFIG.deliverySchedule.summaryMn}
              </p>
              <div style={{ fontSize: 13.5, color: "var(--ink-muted)", fontWeight: 600 }}>
                Хүргэлтийн хязгаар: {STORE_CONFIG.deliverySchedule.coverageMn}
              </div>
            </div>
          </div>
        </div>

        {/* Delivery Zones */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16, marginBottom: 32 }}>
          {STORE_CONFIG.deliveryZones.map((zone) => (
            <div key={zone.id} className="az-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontWeight: 800, color: "var(--jp-red)" }}>
                  <Truck size={17} />
                  {zone.isPickup ? "Салбараас авах" : "Хүргэлтийн бүс"}
                </span>
                <strong style={{ fontSize: 18 }}>{zone.fee === 0 ? "Үнэгүй" : formatMnt(zone.fee)}</strong>
              </div>
              <h3 style={{ margin: 0, fontSize: 16 }}>{zone.title}</h3>
              <p style={{ margin: 0, fontSize: 13.5, color: "var(--ink-muted)", lineHeight: 1.55 }}>
                {zone.coverage}
              </p>
              <div style={{ marginTop: "auto", paddingTop: 10, borderTop: "1px dashed var(--border)", fontSize: 12.5 }}>
                <div>⏱ {zone.eta}</div>
                {zone.freeThreshold !== null && (
                  <div style={{ color: "var(--matcha-dark)", fontWeight: 700, marginTop: 3 }}>
                    ✓ {formatMnt(zone.freeThreshold)}-с дээш захиалгад үнэгүй
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Payment & Order Statuses */}
        <div className="az-checkout-grid">
          <div className="az-card">
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <CreditCard size={19} color="var(--jp-red)" />
              <h2 style={{ margin: 0, fontSize: 18 }}>Төлбөрийн нөхцөл</h2>
            </div>
            <p style={{ margin: "0 0 14px", fontSize: 14, color: "var(--ink-muted)", lineHeight: 1.65 }}>
              {STORE_CONFIG.bankTransfer.policyNote}
            </p>
            <div
              style={{
                padding: 16,
                borderRadius: 14,
                background: "var(--cream)",
                border: "1px solid var(--border)",
                fontSize: 14,
                display: "grid",
                gap: 6,
              }}
            >
              <div>
                Банк: <strong>{STORE_CONFIG.bankTransfer.bankName}</strong>
              </div>
              <div>
                Дансны дугаар: <strong>{STORE_CONFIG.bankTransfer.accountNumber}</strong>
              </div>
              <div>
                Хүлээн авагч: <strong>{STORE_CONFIG.bankTransfer.accountHolder}</strong>
              </div>
              <div>
                Гүйлгээний утга: <strong>{STORE_CONFIG.bankTransfer.referenceNote}</strong>
              </div>
              <div>
                Холбогдох утас: <strong>{STORE_CONFIG.phones.join(" · ")}</strong>
              </div>
            </div>
          </div>

          <div className="az-card">
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <Building2 size={19} color="var(--jp-red)" />
              <h2 style={{ margin: 0, fontSize: 18 }}>Захиалгын төлөвүүд</h2>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {STORE_CONFIG.orderStatuses.map((st) => (
                <div
                  key={st.key}
                  style={{
                    display: "flex",
                    gap: 10,
                    alignItems: "flex-start",
                    padding: "9px 12px",
                    borderRadius: 12,
                    background: "var(--cream)",
                    border: "1px solid var(--border)",
                  }}
                >
                  <span
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 999,
                      background: st.key === "cancelled" ? "#dcd4c8" : "var(--jp-red)",
                      color: st.key === "cancelled" ? "var(--charcoal)" : "#fffcf6",
                      fontSize: 11.5,
                      fontWeight: 800,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {st.step === 0 ? "×" : st.step}
                  </span>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 13.5 }}>{st.label}</div>
                    <div style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>{st.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Branches */}
        <div className="az-card" style={{ marginTop: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <MapPin size={19} color="var(--jp-red)" />
            <h2 style={{ margin: 0, fontSize: 18 }}>Салбар дэлгүүрүүдийн байршил</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
            {STORE_CONFIG.branches.map((b) => (
              <div
                key={b.id}
                style={{
                  padding: 14,
                  borderRadius: 14,
                  background: "var(--cream)",
                  border: "1px solid var(--border)",
                }}
              >
                <div style={{ fontWeight: 800, marginBottom: 4 }}>{b.name}</div>
                <div style={{ fontSize: 13.5 }}>{b.address}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
