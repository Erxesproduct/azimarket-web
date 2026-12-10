import React from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { getAbout, getCatalog } from "@/lib/catalog";
import { STORE_CONFIG } from "@/lib/store-config";

export const metadata = {
  title: "Бидний тухай | AZI MARKET — Since 1999",
  description: "1999 оноос хойш Монголын зах зээлд Японы жинхэнэ хүнс, амттан, бүтээгдэхүүнүүдийг импортлон хүргэж буй Ази маркет.",
};

export default function AboutPage() {
  const about = getAbout();
  const catalog = getCatalog();

  return (
    <section className="az-section">
      <div className="az-container">
        <div className="az-card" style={{ marginBottom: 28 }}>
          <div className="az-pdp-grid" style={{ alignItems: "center" }}>
            <div>
              <div className="az-eyebrow">SINCE 1999 · 25+ ЖИЛИЙН ИТГЭЛЦЭЛ</div>
              <h1
                style={{
                  fontFamily: "var(--font-serif-cyr)",
                  fontSize: "clamp(28px, 3.4vw, 42px)",
                  lineHeight: 1.15,
                  margin: "0 0 14px",
                }}
              >
                {about.title || "Azi Market | Since 1999"}
              </h1>
              <p style={{ fontSize: 15.5, lineHeight: 1.75, color: "var(--ink-muted)", margin: "0 0 16px" }}>
                {STORE_CONFIG.descriptionMn}
              </p>
              {about.body && (
                <p
                  style={{
                    fontSize: 14.5,
                    lineHeight: 1.7,
                    color: "var(--charcoal)",
                    padding: 16,
                    borderRadius: 14,
                    background: "var(--cream)",
                    border: "1px dashed var(--border-strong)",
                    margin: "0 0 22px",
                  }}
                >
                  {about.body}
                </p>
              )}
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Link href="/products" className="az-btn az-btn-primary az-btn-sm">
                  Бүтээгдэхүүн үзэх ({catalog.stats.totalProducts})
                </Link>
                <Link href="/delivery" className="az-btn az-btn-secondary az-btn-sm">
                  Хүргэлтийн нөхцөл
                </Link>
              </div>
            </div>

            <div>
              <img
                src={about.image || "/images/hero-azimarket.webp"}
                alt="Ази маркет — Since 1999"
                style={{
                  width: "100%",
                  borderRadius: 20,
                  border: "1px solid var(--border)",
                  objectFit: "cover",
                }}
              />
            </div>
          </div>
        </div>

        {/* Store Locations */}
        <div className="az-section-head">
          <div>
            <div className="az-eyebrow">STORE LOCATIONS · САЛБАР ДЭЛГҮҮРҮҮД</div>
            <h2 className="az-section-title">Улаанбаатар хот дахь манай салбарууд</h2>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
          {STORE_CONFIG.branches.map((branch) => (
            <div key={branch.id} className="az-card">
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--jp-red)", fontWeight: 800, marginBottom: 8 }}>
                <MapPin size={18} />
                <span>{branch.name}</span>
              </div>
              <p style={{ margin: "0 0 8px", fontWeight: 700, fontSize: 15 }}>{branch.address}</p>
              <p style={{ margin: 0, fontSize: 13.5, color: "var(--ink-muted)" }}>{branch.note}</p>
            </div>
          ))}
        </div>

        <div className="az-card" style={{ marginTop: 22, display: "flex", flexWrap: "wrap", gap: 20, justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <ShieldCheck size={22} color="var(--matcha-dark)" />
            <span>
              <strong>Алтандүрэм ХХК (Ази маркет)</strong> · 1999 оноос хойш албан ёсны импортлогч
            </span>
          </div>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap", fontSize: 14, fontWeight: 700 }}>
            <a href={`tel:${STORE_CONFIG.primaryPhone}`} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Phone size={15} color="var(--jp-red)" />
              {STORE_CONFIG.phones.join(" · ")}
            </a>
            <a href={`mailto:${STORE_CONFIG.email}`} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Mail size={15} color="var(--jp-red)" />
              {STORE_CONFIG.email}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
