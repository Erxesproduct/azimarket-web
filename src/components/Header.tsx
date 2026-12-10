"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Heart,
  Menu,
  Package,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { getDrawerMeta, getMainCategories } from "@/lib/catalog";
import { STORE_CONFIG } from "@/lib/store-config";
import { useStore } from "@/lib/store-context";

const NAV_ITEMS = [
  { label: "НҮҮР", href: "/" },
  { label: "БҮТЭЭГДЭХҮҮН", href: "/products" },
  { label: "БРЭНДҮҮД", href: "/brands" },
  { label: "БИЧЛЭГ", href: "/videos" },
  { label: "НИЙТЛЭЛ", href: "/articles" },
  { label: "БИДНИЙ ТУХАЙ", href: "/about" },
];

export function Header() {
  const pathname = usePathname();
  const { cartCount, wishlist, orders, openCart, openSearch } = useStore();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [prevPath, setPrevPath] = useState(pathname);

  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setMegaOpen(false);
    setMobileOpen(false);
  }

  const categories = getMainCategories();

  return (
    <>
      <div className="az-top-strip">
        <div className="az-container az-top-strip-inner">
          <div className="az-top-strip-left">
            <span className="az-jp-tag az-hide-mobile">日本直輸入</span>
            <span className="az-hide-mobile">·</span>
            <span>1999 оноос хойш Японы жинхэнэ хүнс & амттан</span>
            <span className="az-hide-mobile">·</span>
            <span className="az-hide-mobile">Хүргэлт 8,000₮ (299,999₮+ үнэгүй)</span>
          </div>
          <div className="az-top-strip-links">
            <Link href="/delivery">Хүргэлтийн нөхцөл</Link>
            <a href={`tel:${STORE_CONFIG.primaryPhone}`}>☎ {STORE_CONFIG.phones.join(" · ")}</a>
          </div>
        </div>
      </div>

      <header className="az-header" onMouseLeave={() => setMegaOpen(false)}>
        <div className="az-container az-header-inner">
          <Link href="/" className="az-brand" aria-label="AZI MARKET нүүр хуудас">
            <span className="az-hanko" aria-hidden="true">
              亜
            </span>
            <span className="az-brand-text">
              <span className="az-brand-name">AZI MARKET</span>
              <span className="az-brand-sub">SINCE 1999 · JAPAN</span>
            </span>
          </Link>

          <nav className="az-nav" aria-label="Үндсэн цэс">
            <Link href="/" className={`az-nav-link ${pathname === "/" ? "active" : ""}`}>
              НҮҮР
            </Link>
            <Link
              href="/products"
              className={`az-nav-link ${pathname.startsWith("/products") ? "active" : ""}`}
            >
              БҮТЭЭГДЭХҮҮН
            </Link>
            <button
              type="button"
              className={`az-nav-link ${megaOpen ? "active" : ""}`}
              aria-expanded={megaOpen}
              onMouseEnter={() => setMegaOpen(true)}
              onClick={() => setMegaOpen((v) => !v)}
            >
              АНГИЛАЛ
              <ChevronDown size={14} />
            </button>
            {NAV_ITEMS.slice(2).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`az-nav-link ${pathname.startsWith(item.href) ? "active" : ""}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="az-header-actions">
            <button
              type="button"
              className="az-icon-btn"
              aria-label="Бүтээгдэхүүн хайх"
              onClick={openSearch}
            >
              <Search size={17} />
            </button>

            <Link href="/orders" className="az-icon-btn az-hide-mobile" aria-label="Миний захиалгууд">
              <Package size={17} />
              {orders.length > 0 && <span className="az-badge-dot">{orders.length}</span>}
            </Link>

            <Link href="/wishlist" className="az-icon-btn az-hide-mobile" aria-label="Хадгалсан бүтээгдэхүүн">
              <Heart size={17} />
              {wishlist.length > 0 && <span className="az-badge-dot">{wishlist.length}</span>}
            </Link>

            <button
              type="button"
              className="az-bag-btn"
              aria-label="Сагс нээх"
              onClick={openCart}
            >
              <ShoppingBag size={16} />
              <span className="az-bag-label">Сагс</span>
              <span>({cartCount})</span>
            </button>

            <button
              type="button"
              className="az-icon-btn az-mobile-trigger"
              aria-label="Цэс нээх"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={18} />
            </button>
          </div>
        </div>

        {/* Japanese Discovery Cabinet Mega Menu */}
        {megaOpen && (
          <div className="az-mega-panel" role="region" aria-label="Ангиллын цэс">
            <div className="az-container">
              <div className="az-mega-head">
                <div>
                  <span className="az-jp-tag" style={{ fontSize: 11, color: "var(--jp-red)", fontWeight: 700 }}>
                    日本のマーケット棚 · JAPANESE MARKET CABINET
                  </span>
                  <div style={{ fontSize: 18, fontWeight: 800, marginTop: 2 }}>
                    Япон бүтээгдэхүүний ангиллууд
                  </div>
                </div>
                <Link href="/products" className="az-link-more" onClick={() => setMegaOpen(false)}>
                  Бүх бүтээгдэхүүн үзэх →
                </Link>
              </div>

              <div className="az-mega-grid">
                {categories.slice(0, 8).map((cat) => {
                  const meta = getDrawerMeta(cat.id, cat.name);
                  return (
                    <div
                      key={cat.id}
                      className="az-mega-drawer"
                      style={{ background: meta.accentBg, borderColor: meta.accentBorder }}
                    >
                      <Link
                        href={`/products?category=${cat.id}`}
                        className="az-mega-drawer-top"
                        onClick={() => setMegaOpen(false)}
                      >
                        <div>
                          <div className="az-jp-tag" style={{ fontSize: 10.5, color: meta.accentText, fontWeight: 700 }}>
                            {meta.jpLabel}
                          </div>
                          <div className="az-mega-drawer-title">{meta.shortMn}</div>
                        </div>
                        <span className="az-mega-drawer-count">{cat.count}</span>
                      </Link>
                      {cat.children.length > 0 && (
                        <div className="az-mega-sublist">
                          {cat.children.slice(0, 5).map((ch) => (
                            <Link
                              key={ch.id}
                              href={`/products?category=${ch.id}`}
                              className="az-mega-subpill"
                              onClick={() => setMegaOpen(false)}
                            >
                              {ch.name.split("/")[0].trim()}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </header>

      {megaOpen && <div className="az-mega-backdrop" onClick={() => setMegaOpen(false)} />}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="az-overlay" onClick={() => setMobileOpen(false)}>
          <div
            className="az-drawer"
            style={{ maxWidth: 340 }}
            onClick={(e) => e.stopPropagation()}
          >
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
                <span className="az-hanko" style={{ width: 32, height: 32, fontSize: 15 }}>
                  亜
                </span>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 15 }}>AZI MARKET</div>
                  <div style={{ fontSize: 10, color: "var(--jp-red)", fontWeight: 700 }}>
                    SINCE 1999 · JAPAN
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="az-icon-btn"
                aria-label="Хаах"
                onClick={() => setMobileOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: 18, overflowY: "auto", flex: 1 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 20 }}>
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    style={{
                      padding: "11px 14px",
                      borderRadius: 12,
                      fontWeight: 800,
                      fontSize: 14,
                      background: pathname === item.href ? "#fdf0ed" : "var(--cream)",
                      color: pathname === item.href ? "var(--jp-red)" : "var(--charcoal)",
                    }}
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/delivery"
                  onClick={() => setMobileOpen(false)}
                  style={{
                    padding: "11px 14px",
                    borderRadius: 12,
                    fontWeight: 800,
                    fontSize: 14,
                    background: "var(--cream)",
                  }}
                >
                  ХҮРГЭЛТ & САЛБАРУУД
                </Link>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 4 }}>
                  <Link
                    href="/orders"
                    onClick={() => setMobileOpen(false)}
                    style={{
                      padding: "10px 12px",
                      borderRadius: 12,
                      fontWeight: 800,
                      fontSize: 13,
                      background: "#fdf0ed",
                      color: "var(--jp-red)",
                      textAlign: "center",
                    }}
                  >
                    Захиалгууд ({orders.length})
                  </Link>
                  <Link
                    href="/wishlist"
                    onClick={() => setMobileOpen(false)}
                    style={{
                      padding: "10px 12px",
                      borderRadius: 12,
                      fontWeight: 800,
                      fontSize: 13,
                      background: "var(--matcha-soft)",
                      color: "var(--matcha-dark)",
                      textAlign: "center",
                    }}
                  >
                    Хадгалсан ({wishlist.length})
                  </Link>
                </div>
              </div>

              <div
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  letterSpacing: "0.12em",
                  color: "var(--ink-muted)",
                  marginBottom: 10,
                  textTransform: "uppercase",
                }}
              >
                Ангиллууд
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {categories.map((cat) => {
                  const meta = getDrawerMeta(cat.id, cat.name);
                  return (
                    <Link
                      key={cat.id}
                      href={`/products?category=${cat.id}`}
                      onClick={() => setMobileOpen(false)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "10px 13px",
                        borderRadius: 12,
                        background: meta.accentBg,
                        border: `1px solid ${meta.accentBorder}`,
                        fontWeight: 700,
                        fontSize: 13.5,
                      }}
                    >
                      <span>{meta.shortMn}</span>
                      <span style={{ fontSize: 12, color: meta.accentText }}>{cat.count}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
