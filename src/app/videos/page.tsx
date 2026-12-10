import React from "react";
import Link from "next/link";
import { ExternalLink, Play } from "lucide-react";
import { getVideos } from "@/lib/catalog";
import { formatMnt } from "@/lib/store-config";

export const metadata = {
  title: "Бүтээгдэхүүний бичлэгүүд | AZI MARKET",
  description: "Ази маркетийн Япон амттан, гоймон, амтлагчуудын танилцуулга видео бичлэгүүд.",
};

export default function VideosPage() {
  const videos = getVideos();

  return (
    <section className="az-section">
      <div className="az-container">
        <div className="az-section-head">
          <div>
            <div className="az-eyebrow">PRODUCT VIDEOS · БҮТЭЭГДЭХҮҮНИЙ БИЧЛЭГҮҮД</div>
            <h1 className="az-section-title">Япон бүтээгдэхүүн танилцуулга ({videos.length})</h1>
            <p className="az-section-sub">
              Амт, бэлтгэх арга болон савлагааг бичлэгээр нь үзээд бүтээгдэхүүн рүү шууд ороорой.
            </p>
          </div>
          <Link href="/products" className="az-link-more">
            Бүх бүтээгдэхүүн →
          </Link>
        </div>

        <div className="az-product-grid">
          {videos.map((vid) => (
            <article key={vid.id} className="az-video-card">
              <div className="az-video-thumb-wrap">
                <img
                  src={vid.thumbnail || "/images/hero-azimarket.webp"}
                  alt={vid.name}
                  className="az-video-thumb"
                  loading="lazy"
                />
                {vid.videoUrl ? (
                  <a
                    href={vid.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="az-play-pill"
                    aria-label={`${vid.name} видео үзэх`}
                  >
                    <Play size={16} fill="currentColor" />
                  </a>
                ) : (
                  <span className="az-play-pill">
                    <Play size={16} fill="currentColor" />
                  </span>
                )}
              </div>
              <div style={{ padding: 14, display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: 14, lineHeight: 1.35 }}>{vid.name}</div>
                {vid.price > 0 && (
                  <div style={{ fontSize: 15, fontWeight: 800, color: "var(--jp-red)" }}>
                    {formatMnt(vid.price)}
                  </div>
                )}
                <div style={{ display: "flex", gap: 8, marginTop: "auto", paddingTop: 6 }}>
                  {vid.productId && (
                    <Link
                      href={`/products/${vid.productId}`}
                      className="az-btn az-btn-secondary az-btn-sm"
                      style={{ flex: 1, padding: "8px 10px", fontSize: 12 }}
                    >
                      Дэлгэрэнгүй
                    </Link>
                  )}
                  {vid.videoUrl && (
                    <a
                      href={vid.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="az-btn az-btn-primary az-btn-sm"
                      style={{ padding: "8px 10px", fontSize: 12 }}
                    >
                      Үзэх <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
