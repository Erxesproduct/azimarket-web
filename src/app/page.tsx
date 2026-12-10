import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, ExternalLink, Play, Sparkles } from "lucide-react";
import {
  getArticles,
  getBestsellers,
  getBrands,
  getCatalog,
  getCategorySectionProducts,
  getDrawerMeta,
  getFeaturedDiscoveries,
  getMainCategories,
  getVideos,
} from "@/lib/catalog";
import { formatMnt, STORE_CONFIG } from "@/lib/store-config";
import { TreasureBoxHero } from "@/components/TreasureBoxHero";
import { DiscoveryStages, type DiscoveryStageData } from "@/components/DiscoveryStages";
import { ProductCard } from "@/components/ProductCard";

export default function HomePage() {
  const catalog = getCatalog();
  const categories = getMainCategories();
  const brands = getBrands();
  const featured = getFeaturedDiscoveries(12);
  const bestsellers = getBestsellers(8);
  const sweets = getCategorySectionProducts(197114, 8);
  const noodles = getCategorySectionProducts(197117, 8);
  const pantry = getCategorySectionProducts(197116, 4);
  const drinks = getCategorySectionProducts(262145, 8);
  const dailyEssentials = getCategorySectionProducts(352905, 4);
  const videos = getVideos().slice(0, 6);
  const articles = getArticles();

  const discoveryStages: DiscoveryStageData[] = [
    {
      id: "sweet-discovery",
      step: "01",
      enLabel: "SWEET DISCOVERY",
      jpLabel: "お菓子",
      mnTitle: "Амттаны нээлт",
      mnDesc: "Pocky, мочи, жигнэмэг, шоколад болон Японы улирлын онцлох амттанууд.",
      href: "/products?category=197114",
      products: sweets,
    },
    {
      id: "matcha-moments",
      step: "02",
      enLabel: "MATCHA MOMENTS",
      jpLabel: "抹茶・飲料",
      mnTitle: "Матча & Цай кофе",
      mnDesc: "Жинхэнэ Япон матча, Blendy кофе, ногоон цай болон сэргээх ундаанууд.",
      href: "/products?category=262145",
      products: drinks,
    },
    {
      id: "pantry-treasures",
      step: "03",
      enLabel: "PANTRY TREASURES",
      jpLabel: "ラーメン・調味料",
      mnTitle: "Гоймон & Гал тогоо",
      mnDesc: "Рамен, удон, мисо шөл, Kewpie, Kikkoman, Otafuku болон карри амтлагчууд.",
      href: "/products?category=197117",
      products: [...noodles.slice(0, 2), ...pantry.slice(0, 2)],
    },
  ];

  const socialMosaic = [...sweets.slice(0, 2), ...drinks.slice(0, 1), ...noodles.slice(0, 1)];

  return (
    <>
      {/* 1. OPEN THE MYSTERY BOX HERO */}
      <TreasureBoxHero
        mysteryPool={featured}
        totalProducts={catalog.stats.totalProducts}
        totalBrands={brands.length}
      />

      {/* 2. SCROLL DISCOVERY — 3 TREASURE STAGES */}
      <DiscoveryStages stages={discoveryStages} />

      {/* 3. CATEGORY DISCOVERY — JAPANESE MARKET DRAWERS */}
      <section className="az-section" aria-label="Япон захын шүүгээнүүд">
        <div className="az-container">
          <div className="az-section-head">
            <div>
              <div className="az-eyebrow">
                <Sparkles size={13} />
                JAPANESE MARKET DRAWERS · ЯПОН АНГИЛЛЫН ШҮҮГЭЭ
              </div>
              <h2 className="az-section-title">Ангиллаар нь нээж үзээрэй</h2>
              <p className="az-section-sub">
                Амттан, рамен, амтлагч, матча, хүүхдийн болон эрүүл мэндийн бүх жинхэнэ ангиллууд.
              </p>
            </div>
            <Link href="/products" className="az-link-more">
              Бүх {catalog.stats.totalProducts} бүтээгдэхүүн <ArrowRight size={15} />
            </Link>
          </div>

          <div className="az-drawer-grid">
            {categories.map((cat) => {
              const meta = getDrawerMeta(cat.id, cat.name);
              const fallbackProduct = getCategorySectionProducts(cat.id, 1)[0];
              const thumb = cat.image || fallbackProduct?.thumbnail || "/images/hero-azimarket.webp";
              return (
                <Link
                  key={cat.id}
                  href={`/products?category=${cat.id}`}
                  className="az-drawer-card"
                  style={{ background: meta.accentBg, borderColor: meta.accentBorder }}
                >
                  <div className="az-drawer-top">
                    <div>
                      <div className="az-drawer-jp" style={{ color: meta.accentText }}>
                        {meta.jpLabel}
                      </div>
                      <h3 className="az-drawer-title">{meta.shortMn}</h3>
                    </div>
                    <img src={thumb} alt={meta.shortMn} className="az-drawer-thumb" loading="lazy" />
                  </div>
                  <div className="az-drawer-handle">
                    <span>{cat.count} бүтээгдэхүүн</span>
                    <span style={{ color: meta.accentText }}>Нээх →</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4A. FEATURED DISCOVERIES */}
      <section className="az-section az-section-soft">
        <div className="az-container">
          <div className="az-section-head">
            <div>
              <div className="az-eyebrow">FEATURED DISCOVERIES · ОНЦЛОХ НЭЭЛТҮҮД</div>
              <h2 className="az-section-title">Японоос онцолсон шинэ & дуртай амтууд</h2>
            </div>
            <Link href="/products" className="az-link-more">
              Бүгдийг үзэх <ArrowRight size={15} />
            </Link>
          </div>
          <div className="az-product-grid">
            {featured.slice(0, 8).map((p, idx) => (
              <ProductCard key={p.id} product={p} priority={idx < 4} />
            ))}
          </div>
        </div>
      </section>

      {/* 4B. JAPANESE BESTSELLERS */}
      <section className="az-section">
        <div className="az-container">
          <div className="az-section-head">
            <div>
              <div className="az-eyebrow">JAPANESE BESTSELLERS · ХАМГИЙН ИХ ЗАХИАЛГАТАЙ</div>
              <h2 className="az-section-title">Хэрэглэгчдийн хамгийн их сонгодог бүтээгдэхүүнүүд</h2>
            </div>
            <Link href="/products" className="az-link-more">
              Бүх хит бүтээгдэхүүн <ArrowRight size={15} />
            </Link>
          </div>
          <div className="az-product-grid">
            {bestsellers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 4C. SWEET TREASURES & MATCHA MOMENTS */}
      <section className="az-section az-section-soft">
        <div className="az-container">
          <div className="az-section-head">
            <div>
              <div className="az-eyebrow">SWEET TREASURES · АМТТАНЫ ЭРДЭНЭС</div>
              <h2 className="az-section-title">Япон амттан, жигнэмэг & шоколад</h2>
            </div>
            <Link href="/products?category=197114" className="az-link-more">
              Бүх амттан үзэх <ArrowRight size={15} />
            </Link>
          </div>
          <div className="az-product-grid">
            {sweets.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          <div className="az-section-head" style={{ marginTop: 44 }}>
            <div>
              <div className="az-eyebrow" style={{ color: "var(--matcha-dark)" }}>
                MATCHA & DRINKS · МАТЧА, ЦАЙ, КОФЕ
              </div>
              <h2 className="az-section-title">Матча, ногоон цай & сэргээх ундаанууд</h2>
            </div>
            <Link href="/products?category=262145" className="az-link-more">
              Бүх ундаа, цай <ArrowRight size={15} />
            </Link>
          </div>
          <div className="az-product-grid">
            {drinks.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 4D. RAMEN & PANTRY + DAILY ESSENTIALS */}
      <section className="az-section">
        <div className="az-container">
          <div className="az-section-head">
            <div>
              <div className="az-eyebrow">RAMEN & PANTRY · ГОЙМОН, БУДАА, АМТЛАГЧ</div>
              <h2 className="az-section-title">Гэртээ Япон хоол хийхэд хэрэгтэй бүхэн</h2>
            </div>
            <Link href="/products?category=197117" className="az-link-more">
              Гоймон & Шөл <ArrowRight size={15} />
            </Link>
          </div>
          <div className="az-product-grid">
            {noodles.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          {dailyEssentials.length > 0 && (
            <>
              <div className="az-section-head" style={{ marginTop: 44 }}>
                <div>
                  <div className="az-eyebrow">DAILY JAPANESE ESSENTIALS · ӨДӨР ТУТМЫН ХЭРЭГЦЭЭ</div>
                  <h2 className="az-section-title">Витамин, гоо сайхан & ахуйн бүтээгдэхүүн</h2>
                </div>
                <Link href="/products?category=352905" className="az-link-more">
                  Бүгдийг үзэх <ArrowRight size={15} />
                </Link>
              </div>
              <div className="az-product-grid">
                {dailyEssentials.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* 5. JAPANESE BRAND DISCOVERY */}
      <section className="az-section az-section-soft" aria-label="Япон брэндүүд">
        <div className="az-container">
          <div className="az-section-head">
            <div>
              <div className="az-eyebrow">JAPANESE BRAND DISCOVERY · АЛБАН ЁСНЫ БРЭНДҮҮД</div>
              <h2 className="az-section-title">Японы алдартай брэндүүдийг нэг дороос</h2>
              <p className="az-section-sub">
                Fujiya, Kewpie, Kikkoman, Blendy, Marukome, Otafuku, Itsuki, Showa болон бусад брэндүүд.
              </p>
            </div>
            <Link href="/brands" className="az-link-more">
              Бүх {brands.length} брэнд <ArrowRight size={15} />
            </Link>
          </div>

          <div className="az-brand-grid">
            {brands.slice(0, 12).map((brand) => (
              <Link
                key={brand.id}
                href={`/products?brand=${encodeURIComponent(brand.name)}`}
                className="az-brand-card"
              >
                <div className="az-brand-logo-box">
                  {brand.image ? (
                    <img src={brand.image} alt={brand.name} className="az-brand-logo" loading="lazy" />
                  ) : (
                    <span style={{ fontWeight: 800, fontSize: 15 }}>{brand.name}</span>
                  )}
                </div>
                <div>
                  <div className="az-brand-card-name">{brand.name}</div>
                  {brand.count > 0 && (
                    <div className="az-brand-card-count">{brand.count} бүтээгдэхүүн</div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. VIDEOS & ARTICLES */}
      <section className="az-section">
        <div className="az-container">
          <div className="az-section-head">
            <div>
              <div className="az-eyebrow">VIDEOS & STORIES · БИЧЛЭГ & ЖОР</div>
              <h2 className="az-section-title">Япон амтыг дүрс бичлэг & жороор нээгээрэй</h2>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Link href="/videos" className="az-link-more">
                Бүх {catalog.stats.totalVideos} бичлэг
              </Link>
              <Link href="/articles" className="az-link-more">
                Нийтлэлүүд
              </Link>
            </div>
          </div>

          <div className="az-media-split">
            <div className="az-video-grid">
              {videos.slice(0, 3).map((vid) => (
                <Link
                  key={vid.id}
                  href={vid.productId ? `/products/${vid.productId}` : "/videos"}
                  className="az-video-card"
                >
                  <div className="az-video-thumb-wrap">
                    <img
                      src={vid.thumbnail || "/images/hero-azimarket.webp"}
                      alt={vid.name}
                      className="az-video-thumb"
                      loading="lazy"
                    />
                    <span className="az-play-pill" aria-hidden="true">
                      <Play size={16} fill="currentColor" />
                    </span>
                  </div>
                  <div style={{ padding: 12 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        lineHeight: 1.35,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {vid.name}
                    </div>
                    {vid.price > 0 && (
                      <div style={{ fontSize: 13.5, fontWeight: 800, color: "var(--jp-red)", marginTop: 4 }}>
                        {formatMnt(vid.price)}
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>

            {articles[0] && (
              <Link href="/articles" className="az-article-feature">
                {articles[0].image && (
                  <img
                    src={articles[0].image}
                    alt={articles[0].title}
                    style={{ width: "100%", height: 220, objectFit: "cover" }}
                    loading="lazy"
                  />
                )}
                <div style={{ padding: 22, display: "flex", flexDirection: "column", flex: 1 }}>
                  <div className="az-eyebrow" style={{ marginBottom: 6 }}>
                    <BookOpen size={13} />
                    JAPANESE RECIPE STORY · НИЙТЛЭЛ
                  </div>
                  <h3
                    style={{
                      fontFamily: "var(--font-serif-cyr)",
                      fontSize: 22,
                      lineHeight: 1.28,
                      margin: "0 0 10px",
                    }}
                  >
                    {articles[0].title}
                  </h3>
                  <p style={{ margin: "0 0 18px", fontSize: 14, color: "var(--ink-muted)", flex: 1 }}>
                    Японы уламжлалт хоол амтлагчуудыг гэрийн нөхцөлд хэрхэн хялбар бөгөөд амттай
                    хэрэглэх талаарх Ази маркетийн нийтлэл.
                  </p>
                  <span style={{ fontWeight: 800, fontSize: 13.5, color: "var(--jp-red)" }}>
                    Дэлгэрэнгүй унших →
                  </span>
                </div>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* 7. SOCIAL MEDIA EXPERIENCE */}
      <section className="az-section" style={{ paddingTop: 10 }}>
        <div className="az-container">
          <div className="az-social-panel">
            <div>
              <div
                style={{
                  fontSize: 11.5,
                  fontWeight: 800,
                  letterSpacing: "0.16em",
                  color: "#e6b4a9",
                  marginBottom: 8,
                }}
              >
                @AZIMARKET · COMMUNITY & NEW ARRIVALS
              </div>
              <h2
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(28px, 3.6vw, 44px)",
                  lineHeight: 1.08,
                  margin: "0 0 12px",
                  color: "#fffcf6",
                }}
              >
                DISCOVER MORE JAPAN WITH US.
              </h2>
              <p style={{ margin: "0 0 24px", fontSize: 15, color: "#e5dbd0", maxWidth: 480 }}>
                Шинээр ирсэн Япон амттан, улирлын онцлох хямдрал, хоолны санаа болон салбар
                дэлгүүрүүдийн мэдээллийг албан ёсны Facebook болон Instagram хуудсаас дагаарай.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                <a
                  href={STORE_CONFIG.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="az-btn az-btn-primary"
                >
                  Facebook · @Azimarket
                  <ExternalLink size={15} />
                </a>
                <a
                  href={STORE_CONFIG.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="az-btn"
                  style={{
                    background: "rgba(255, 252, 246, 0.12)",
                    color: "#fffcf6",
                    borderColor: "rgba(255, 252, 246, 0.35)",
                  }}
                >
                  Instagram · @Azimarket
                  <ExternalLink size={15} />
                </a>
              </div>
            </div>

            <div className="az-social-mosaic">
              {socialMosaic.map((item) => (
                <Link key={item.id} href={`/products/${item.id}`} className="az-social-tile">
                  <img
                    src={item.thumbnail || "/images/hero-azimarket.webp"}
                    alt={item.name}
                    loading="lazy"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
