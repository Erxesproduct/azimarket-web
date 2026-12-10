"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Gift, PackageOpen, RefreshCw, Sparkles, X } from "lucide-react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

interface TreasureBoxHeroProps {
  mysteryPool: Product[];
  totalProducts: number;
  totalBrands: number;
}

export function TreasureBoxHero({
  mysteryPool,
  totalProducts,
  totalBrands,
}: TreasureBoxHeroProps) {
  const [boxOpen, setBoxOpen] = useState(false);
  const [batchIndex, setBatchIndex] = useState(0);

  const batchSize = 4;
  const totalBatches = Math.max(1, Math.floor(mysteryPool.length / batchSize));
  const currentDiscoveries = mysteryPool.slice(
    (batchIndex % totalBatches) * batchSize,
    (batchIndex % totalBatches) * batchSize + batchSize
  );

  function handleOpenBox() {
    setBoxOpen(true);
  }

  function handleNextBatch() {
    setBatchIndex((prev) => (prev + 1) % totalBatches);
  }

  return (
    <section className="az-hero" aria-label="AZI MARKET гол танилцуулга">
      <div className="az-container">
        <div className="az-hero-card">
          <div className="az-hero-grid">
            {/* Editorial Copy Side */}
            <div>
              <div className="az-hero-stamp-row">
                <span className="az-stamp-badge">
                  <Gift size={13} />
                  SINCE 1999 · JAPANESE TREASURE BOX
                </span>
                <span className="az-stamp-jp az-jp-tag">日本からの小さな贈り物</span>
              </div>

              <h1 className="az-hero-kicker">A LITTLE BOX FULL OF JAPAN.</h1>
              <p className="az-hero-title-mn">ЯПОНООС ИРСЭН ЖИЖИГХЭН ГАЙХАМШГУУД.</p>
              <p className="az-hero-desc">
                Японы дуртай амт, шинэ нээлт, өдөр тутмын хэрэгцээт бүтээгдэхүүнүүд нэг дор.
                1999 оноос хойш жинхэнэ Япон хүнс, амттан, гоймон, амтлагч, матчаг Монголын
                хэрэглэгчдэд хүргэж буй Ази маркет.
              </p>

              <div className="az-hero-cta-row">
                <button
                  type="button"
                  className="az-btn az-btn-primary"
                  onClick={boxOpen ? handleNextBatch : handleOpenBox}
                >
                  {boxOpen ? <RefreshCw size={17} /> : <PackageOpen size={18} />}
                  {boxOpen ? "ӨӨР НЭЭЛТ ХАРАХ" : "ХАЙРЦГИЙГ НЭЭХ"}
                </button>

                <Link href="/products" className="az-btn az-btn-secondary">
                  БҮХ БҮТЭЭГДЭХҮҮН
                  <ArrowRight size={16} />
                </Link>
              </div>

              <div className="az-hero-meta-grid">
                <div className="az-hero-stat">
                  <strong>{totalProducts}+</strong>
                  <span>Япон бүтээгдэхүүн</span>
                </div>
                <div className="az-hero-stat">
                  <strong>{totalBrands}</strong>
                  <span>Албан ёсны брэнд</span>
                </div>
                <div className="az-hero-stat">
                  <strong>1999</strong>
                  <span>Оноос хойш</span>
                </div>
              </div>
            </div>

            {/* Signature Japanese Parcel Visual Side */}
            <div className="az-hero-visual-wrap">
              <div className={`az-parcel-frame ${boxOpen ? "is-open" : ""}`}>
                <img
                  src="/images/hero-azimarket.webp"
                  alt="Ази маркет — Японы амттан, Pocky, KitKat, рамен болон илгээмжийн хайрцаг"
                  loading="eager"
                  fetchPriority="high"
                  className="az-parcel-img"
                />
                <div className="az-parcel-ribbon">
                  <div className="az-parcel-postmark">
                    TOKYO → ULAANBAATAR
                    <small>アジマーケット · 1999</small>
                  </div>
                  <button
                    type="button"
                    className="az-btn az-btn-primary az-btn-sm az-hide-mobile"
                    style={{ pointerEvents: "auto", whiteSpace: "nowrap" }}
                    onClick={() => setBoxOpen((prev) => !prev)}
                  >
                    <Sparkles size={14} />
                    {boxOpen ? "Нээлттэй" : "Нээж үзэх"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Unboxing Reveal Tray */}
          {boxOpen && (
            <div className="az-unbox-tray" role="region" aria-label="Хайрцгаас гарсан Япон нээлтүүд">
              <div className="az-unbox-header">
                <div>
                  <div className="az-eyebrow" style={{ marginBottom: 2 }}>
                    <Sparkles size={13} />
                    INSIDE THE TREASURE BOX · ХАЙРЦГААС ГАРСАН НЭЭЛТҮҮД
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 800 }}>
                    Өнөөдрийн онцлох 4 Япон бүтээгдэхүүн — шууд сагслах боломжтой
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <button
                    type="button"
                    className="az-btn az-btn-secondary az-btn-sm"
                    onClick={handleNextBatch}
                  >
                    <RefreshCw size={14} />
                    Өөр 4-ийг нээх
                  </button>
                  <button
                    type="button"
                    className="az-icon-btn"
                    aria-label="Хайрцгийг хаах"
                    onClick={() => setBoxOpen(false)}
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              <div className="az-unbox-grid">
                {currentDiscoveries.map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
