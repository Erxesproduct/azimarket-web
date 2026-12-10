import React from "react";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { getMainCategories } from "@/lib/catalog";
import { STORE_CONFIG } from "@/lib/store-config";

export function Footer() {
  const categories = getMainCategories().slice(0, 6);

  return (
    <footer className="az-footer">
      <div className="az-container">
        <div className="az-footer-grid">
          {/* Brand Heritage */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 11, marginBottom: 14 }}>
              <span className="az-hanko" aria-hidden="true">
                亜
              </span>
              <div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 22, color: "#fffcf6" }}>
                  AZI MARKET
                </div>
                <div style={{ fontSize: 10.5, letterSpacing: "0.16em", color: "#e8a59e", fontWeight: 700 }}>
                  SINCE 1999 · AUTHENTIC JAPAN
                </div>
              </div>
            </div>
            <p style={{ fontSize: 13.5, lineHeight: 1.65, color: "#cdc3b5", margin: "0 0 16px" }}>
              {STORE_CONFIG.descriptionMn}
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <a
                href={STORE_CONFIG.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: "7px 14px",
                  borderRadius: 999,
                  border: "1px solid rgba(255,252,246,0.22)",
                  fontSize: 12.5,
                  fontWeight: 700,
                }}
              >
                Facebook ↗
              </a>
              <a
                href={STORE_CONFIG.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: "7px 14px",
                  borderRadius: 999,
                  border: "1px solid rgba(255,252,246,0.22)",
                  fontSize: 12.5,
                  fontWeight: 700,
                }}
              >
                Instagram ↗
              </a>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="az-footer-heading">Ангиллууд</h3>
            <ul className="az-footer-list">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link href={`/products?category=${cat.id}`}>{cat.name.split("/")[0].trim()}</Link>
                </li>
              ))}
              <li>
                <Link href="/brands">Бүх Япон брэндүүд</Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="az-footer-heading">Хэрэглэгчийн үйлчилгээ</h3>
            <ul className="az-footer-list">
              <li>
                <Link href="/delivery">Хүргэлтийн бүс & тариф</Link>
              </li>
              <li>
                <Link href="/orders">Захиалгын төлөв хянах</Link>
              </li>
              <li>
                <Link href="/videos">Бүтээгдэхүүний бичлэгүүд</Link>
              </li>
              <li>
                <Link href="/articles">Япон жор & нийтлэл</Link>
              </li>
              <li>
                <Link href="/about">Бидний тухай (Since 1999)</Link>
              </li>
            </ul>
          </div>

          {/* Store Branches & Contact */}
          <div>
            <h3 className="az-footer-heading">Салбар дэлгүүрүүд & Холбоо барих</h3>
            <ul className="az-footer-list">
              {STORE_CONFIG.branches.map((branch) => (
                <li key={branch.id} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                  <MapPin size={15} style={{ marginTop: 3, flexShrink: 0, color: "#d8c3a5" }} />
                  <span>
                    <strong style={{ color: "#fffcf6" }}>{branch.name}:</strong> {branch.address}
                  </span>
                </li>
              ))}
              <li style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 4 }}>
                <Phone size={15} style={{ flexShrink: 0, color: "#d8c3a5" }} />
                <a href={`tel:${STORE_CONFIG.primaryPhone}`}>{STORE_CONFIG.phones.join(" · ")}</a>
              </li>
              <li style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Mail size={15} style={{ flexShrink: 0, color: "#d8c3a5" }} />
                <a href={`mailto:${STORE_CONFIG.email}`}>{STORE_CONFIG.email}</a>
              </li>
            </ul>
          </div>
        </div>

        <div
          style={{
            paddingTop: 22,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            fontSize: 12.5,
            color: "#9e9384",
          }}
        >
          <span>© 1999–{new Date().getFullYear()} AZI MARKET (Алтандүрэм ХХК). Бүх эрх хуулиар хамгаалагдсан.</span>
          <span className="az-jp-tag">アジマーケット · ウランバートル</span>
        </div>
      </div>
    </footer>
  );
}
