"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

export interface DiscoveryStageData {
  id: string;
  step: string;
  enLabel: string;
  jpLabel: string;
  mnTitle: string;
  mnDesc: string;
  href: string;
  products: Product[];
}

interface DiscoveryStagesProps {
  stages: DiscoveryStageData[];
}

export function DiscoveryStages({ stages }: DiscoveryStagesProps) {
  const [activeId, setActiveId] = useState(stages[0]?.id || "");
  const activeStage = stages.find((s) => s.id === activeId) || stages[0];

  if (!activeStage) return null;

  return (
    <section className="az-section az-section-soft" aria-label="Япон нээлтийн 3 өртөө">
      <div className="az-container">
        <div className="az-section-head">
          <div>
            <div className="az-eyebrow">
              <Sparkles size={13} />
              TREASURE BOX DISCOVERY · ШАТЛАН НЭЭХ АЯЛАЛ
            </div>
            <h2 className="az-section-title">Хайрцаг дотроос юу олдох вэ?</h2>
            <p className="az-section-sub">
              Амттан, Матча болон Япон гал тогооны жинхэнэ бүтээгдэхүүнүүдээс сонгон нээгээрэй.
            </p>
          </div>
          <Link href={activeStage.href} className="az-link-more">
            Энэ ангиллыг бүгдийг үзэх <ArrowRight size={15} />
          </Link>
        </div>

        <div className="az-stage-tabs" role="tablist" aria-label="Нээлтийн сонголтууд">
          {stages.map((stage) => (
            <button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={stage.id === activeStage.id}
              className={`az-stage-tab ${stage.id === activeStage.id ? "active" : ""}`}
              onClick={() => setActiveId(stage.id)}
            >
              <span style={{ opacity: 0.7 }}>{stage.step}</span>
              <span>{stage.mnTitle}</span>
              <span
                className="az-jp-tag"
                style={{ fontSize: 11, opacity: stage.id === activeStage.id ? 0.85 : 0.65 }}
              >
                {stage.jpLabel}
              </span>
            </button>
          ))}
        </div>

        <div
          style={{
            marginBottom: 18,
            padding: "14px 18px",
            borderRadius: 16,
            background: "var(--cream)",
            border: "1px dashed var(--border-strong)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <div>
            <span
              style={{
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: "0.12em",
                color: "var(--jp-red)",
                textTransform: "uppercase",
              }}
            >
              {activeStage.enLabel}
            </span>
            <p style={{ margin: "3px 0 0", fontSize: 14, color: "var(--ink-muted)" }}>
              {activeStage.mnDesc}
            </p>
          </div>
          <Link href={activeStage.href} className="az-btn az-btn-secondary az-btn-sm">
            Бүгдийг харах →
          </Link>
        </div>

        <div className="az-product-grid">
          {activeStage.products.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
