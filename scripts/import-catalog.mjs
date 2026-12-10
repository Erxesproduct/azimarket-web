import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";

const SHOP_URL = "https://azimarket.mn";
const API_BASE = "https://api.zochil.io/v3";
const SHOP_ID = 5850;
const HERO_SOURCE_PATH =
  "C:\\Users\\PC\\.t3\\userdata\\attachments\\4eed7f0d-7473-4e69-b7d5-93aecefcb5bd-77207dd9-d0da-48d0-9f12-36bb8e7b8484.png";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "src", "data");
const IMG_DIR = path.join(ROOT, "public", "images");
const PROD_IMG_DIR = path.join(IMG_DIR, "products");
const BRAND_IMG_DIR = path.join(IMG_DIR, "brands");
const CAT_IMG_DIR = path.join(IMG_DIR, "categories");
const MEDIA_IMG_DIR = path.join(IMG_DIR, "media");

for (const dir of [DATA_DIR, IMG_DIR, PROD_IMG_DIR, BRAND_IMG_DIR, CAT_IMG_DIR, MEDIA_IMG_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

function cleanText(value) {
  if (!value || typeof value !== "string") return "";
  return value.replace(/\r\n/g, "\n").replace(/\u00a0/g, " ").trim();
}

function stripHtml(html) {
  if (!html || typeof html !== "string") return "";
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function extractNextProps(html) {
  const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!match) {
    throw new Error("Could not find __NEXT_DATA__ script");
  }
  const nd = JSON.parse(match[1]);
  return nd?.props?.pageProps || {};
}

async function fetchHtml(url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      Accept: "text/html,application/xhtml+xml",
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return await res.text();
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      Accept: "application/json",
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return await res.json();
}

function parseJsonSafe(str, fallback = []) {
  if (!str) return fallback;
  if (typeof str !== "string") return str;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

function hashUrl(url) {
  return crypto.createHash("sha1").update(url).digest("hex").slice(0, 14);
}

const convertedUrlMap = new Map();

async function downloadToWebp(url, destDir, publicPrefix, maxDim = 760, quality = 78) {
  if (!url || typeof url !== "string" || !url.startsWith("http")) return null;
  const key = `${publicPrefix}:${url}:${maxDim}`;
  if (convertedUrlMap.has(key)) return convertedUrlMap.get(key);

  const fileName = `${hashUrl(url)}.webp`;
  const absPath = path.join(destDir, fileName);
  const publicPath = `${publicPrefix}/${fileName}`;

  if (fs.existsSync(absPath) && fs.statSync(absPath).size > 200) {
    convertedUrlMap.set(key, publicPath);
    return publicPath;
  }

  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0",
        Accept: "image/*,*/*;q=0.8",
      },
    });
    if (!res.ok) return url;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 100) return url;
    await sharp(buf)
      .rotate()
      .resize(maxDim, maxDim, { fit: "inside", withoutEnlargement: true })
      .webp({ quality, effort: 4 })
      .toFile(absPath);
    convertedUrlMap.set(key, publicPath);
    return publicPath;
  } catch {
    return url;
  }
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  async function next() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => next()));
  return results;
}

async function main() {
  console.log("1. Converting user Hero image to WebP...");
  if (fs.existsSync(HERO_SOURCE_PATH)) {
    await sharp(HERO_SOURCE_PATH)
      .rotate()
      .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84, effort: 5 })
      .toFile(path.join(IMG_DIR, "hero-azimarket.webp"));
    console.log("   Saved public/images/hero-azimarket.webp");
  } else {
    console.warn("   WARNING: Hero source image not found at", HERO_SOURCE_PATH);
  }

  console.log("2. Fetching page 1 of azimarket.mn/products...");
  const page1Html = await fetchHtml(`${SHOP_URL}/products?page=1`);
  const pp1 = extractNextProps(page1Html);

  const shop = pp1.shop || pp1.currentShop || {};
  const categoriesRaw = pp1.categories || [];
  const brandsRaw = pp1.brands || [];
  const bestsellerIds = (pp1.bestsellerIds || []).map((id) => Number(id));
  const totalCount = Number(pp1.totalCount || 310);
  const perPage = Number(pp1.products?.length || 24);
  const totalPages = Math.max(1, Math.ceil(totalCount / perPage));

  const productMap = new Map();
  for (const p of pp1.products || []) {
    if (p?.id) productMap.set(Number(p.id), p);
  }

  console.log(
    `   totalCount=${totalCount}, perPage=${perPage}, totalPages=${totalPages}, page1=${productMap.size}`
  );

  console.log(`3. Fetching remaining product pages (2..${totalPages})...`);
  const pageNums = [];
  for (let p = 2; p <= totalPages; p++) pageNums.push(p);

  await runPool(pageNums, 4, async (page) => {
    const html = await fetchHtml(`${SHOP_URL}/products?page=${page}`);
    const pp = extractNextProps(html);
    for (const item of pp.products || []) {
      if (item?.id) productMap.set(Number(item.id), item);
    }
  });

  console.log(`   Collected ${productMap.size} unique products.`);

  const sampleProd = Array.from(productMap.values())[0];
  console.log("   Sample product keys:", Object.keys(sampleProd || {}).join(", "));
  if (sampleProd) {
    console.log(
      "   Sample product category/brand fields:",
      JSON.stringify({
        category_id: sampleProd.category_id,
        category_ids: sampleProd.category_ids,
        categories: sampleProd.categories,
        brand_id: sampleProd.brand_id,
        brand: sampleProd.brand,
        price: sampleProd.price,
        sale_price: sampleProd.sale_price,
        stock: sampleProd.stock,
        quantity: sampleProd.quantity,
      })
    );
  }

  console.log("4. Fetching product videos, articles, banners, and /about...");
  const [videosRes, postsRes, bannersRes, aboutHtml] = await Promise.all([
    fetchJson(`${API_BASE}/storefront/product-videos/list/?shop_id=${SHOP_ID}`).catch(() => ({ data: [] })),
    fetchJson(`${API_BASE}/storefront/posts/${SHOP_ID}`).catch(() => ({ data: [] })),
    fetchJson(`${API_BASE}/storefront/banners/${SHOP_ID}`).catch(() => ({ data: [] })),
    fetchHtml(`${SHOP_URL}/about`).catch(() => ""),
  ]);

  let aboutData = {
    title: "Azi Market | Since 1999",
    body: "1999 оноос хойш Японы жинхэнэ хүнс, амттан, амтлагч болон өдөр тутмын чанартай бүтээгдэхүүнүүдийг Монголын хэрэглэгчдэд хүргэж байна.",
    image: null,
  };
  if (aboutHtml) {
    try {
      const ad = extractNextProps(aboutHtml);
      if (ad?.page) {
        aboutData = {
          title: cleanText(ad.page.name || "Azi Market | Since 1999"),
          body: stripHtml(ad.page.body || ""),
          image: ad.page.image || null,
        };
      }
    } catch {
      // ignore
    }
  }

  // Build category map
  const childToParent = new Map();
  for (const cat of categoriesRaw) {
    for (const ch of cat.children || []) {
      childToParent.set(Number(ch.id), Number(cat.id));
    }
  }

  // Check if products already carry category_ids; if not, fetch category listings
  let hasProdCat = false;
  for (const p of productMap.values()) {
    if (
      p.category_id ||
      (Array.isArray(p.categories) && p.categories.length > 0) ||
      (Array.isArray(p.category_ids) && p.category_ids.length > 0)
    ) {
      hasProdCat = true;
      break;
    }
  }

  const categoryProductMap = new Map();
  if (!hasProdCat) {
    console.log("   Products lack direct category fields; fetching category listings...");
    const allCats = [];
    for (const c of categoriesRaw) {
      allCats.push(Number(c.id));
      for (const ch of c.children || []) allCats.push(Number(ch.id));
    }
    await runPool(allCats, 4, async (cid) => {
      const ids = [];
      try {
        const html = await fetchHtml(`${SHOP_URL}/products?category=${cid}&page=1`);
        const pp = extractNextProps(html);
        const total = Number(pp.totalCount || 0);
        const pageLen = Number(pp.products?.length || 24);
        for (const it of pp.products || []) ids.push(Number(it.id));
        const pages = Math.ceil(total / Math.max(pageLen, 1));
        for (let pg = 2; pg <= pages; pg++) {
          const html2 = await fetchHtml(`${SHOP_URL}/products?category=${cid}&page=${pg}`);
          const pp2 = extractNextProps(html2);
          for (const it of pp2.products || []) ids.push(Number(it.id));
        }
      } catch {
        // skip
      }
      categoryProductMap.set(cid, ids);
    });
  }

  const brandById = new Map();
  for (const b of brandsRaw) {
    brandById.set(Number(b.id), b);
  }

  // Also check if brand_id is present; if not, map brand listings
  let hasProdBrand = false;
  for (const p of productMap.values()) {
    if (p.brand_id || p.brand?.id) {
      hasProdBrand = true;
      break;
    }
  }
  const brandProductMap = new Map();
  if (!hasProdBrand) {
    console.log("   Products lack direct brand_id; fetching brand listings...");
    await runPool(brandsRaw, 4, async (b) => {
      const ids = [];
      try {
        const html = await fetchHtml(`${SHOP_URL}/products?brand=${b.id}&page=1`);
        const pp = extractNextProps(html);
        for (const it of pp.products || []) ids.push(Number(it.id));
        const total = Number(pp.totalCount || 0);
        const pageLen = Number(pp.products?.length || 24);
        const pages = Math.ceil(total / Math.max(pageLen, 1));
        for (let pg = 2; pg <= pages; pg++) {
          const html2 = await fetchHtml(`${SHOP_URL}/products?brand=${b.id}&page=${pg}`);
          const pp2 = extractNextProps(html2);
          for (const it of pp2.products || []) ids.push(Number(it.id));
        }
      } catch {
        // skip
      }
      brandProductMap.set(Number(b.id), ids);
    });
  }

  const rawProducts = Array.from(productMap.values()).sort((a, b) => Number(b.id) - Number(a.id));

  const products = rawProducts.map((p) => {
    const id = Number(p.id);
    const price = Math.round(Number(p.price || 0));
    const salePriceRaw =
      p.sale_price !== null && p.sale_price !== undefined ? Math.round(Number(p.sale_price)) : null;
    const hasSale =
      salePriceRaw !== null && salePriceRaw > 0 && price > 0 && salePriceRaw < price;

    const effectivePrice = hasSale ? salePriceRaw : price;
    const compareAtPrice = hasSale ? price : null;

    const rawImgs = [];
    const parsedImages = parseJsonSafe(p.images, []);
    if (Array.isArray(parsedImages)) {
      for (const entry of parsedImages) {
        if (typeof entry === "string" && entry.startsWith("http")) rawImgs.push(entry);
        else if (entry?.url && typeof entry.url === "string") rawImgs.push(entry.url);
      }
    }
    if (
      p.thumbnail &&
      typeof p.thumbnail === "string" &&
      p.thumbnail.startsWith("http") &&
      !rawImgs.includes(p.thumbnail)
    ) {
      rawImgs.unshift(p.thumbnail);
    }
    if (
      p.image &&
      typeof p.image === "string" &&
      p.image.startsWith("http") &&
      !rawImgs.includes(p.image)
    ) {
      rawImgs.unshift(p.image);
    }

    const catIds = new Set();
    if (p.category_id) catIds.add(Number(p.category_id));
    if (Array.isArray(p.category_ids)) {
      for (const cid of p.category_ids) catIds.add(Number(cid));
    }
    if (Array.isArray(p.categories)) {
      for (const c of p.categories) {
        if (typeof c === "number") catIds.add(c);
        else if (c?.id) catIds.add(Number(c.id));
      }
    }
    for (const [cid, pids] of categoryProductMap.entries()) {
      if (pids.includes(id)) catIds.add(cid);
    }
    for (const cid of Array.from(catIds)) {
      const parentId = childToParent.get(cid);
      if (parentId) catIds.add(parentId);
    }

    let brandId = p.brand_id ? Number(p.brand_id) : p.brand?.id ? Number(p.brand.id) : null;
    if (!brandId) {
      for (const [bid, pids] of brandProductMap.entries()) {
        if (pids.includes(id)) {
          brandId = bid;
          break;
        }
      }
    }
    const brandName =
      brandId && brandById.has(brandId)
        ? cleanText(brandById.get(brandId).name)
        : cleanText(p.brand?.name || "");

    const stockQty =
      typeof p.stock === "number"
        ? p.stock
        : typeof p.quantity === "number"
        ? p.quantity
        : typeof p.remaining === "number"
        ? p.remaining
        : p.status === "out_of_stock"
        ? 0
        : 10;

    const inStock =
      p.is_out_of_stock === true
        ? false
        : p.status === "out_of_stock"
        ? false
        : stockQty > 0;

    const optionsRaw = parseJsonSafe(p.options, []);
    const variantsRaw = Array.isArray(p.variants) ? p.variants : [];
    const variants = variantsRaw
      .filter((v) => v && (v.name || v.title || v.options))
      .map((v, idx) => ({
        id: String(v.id ?? `${id}-v-${idx}`),
        name: cleanText(
          v.name || v.title || (Array.isArray(v.options) ? v.options.join(" / ") : "Үндсэн")
        ),
        price: Math.round(Number(v.sale_price || v.price || effectivePrice)),
        inStock: v.stock === undefined ? inStock : Number(v.stock) > 0,
      }));

    return {
      id,
      slug: String(p.slug || id),
      sku: cleanText(p.sku || p.code || `AZ-${id}`),
      name: cleanText(p.name),
      description: stripHtml(p.description || p.short_description || ""),
      price: effectivePrice,
      compareAtPrice,
      discountPercent:
        hasSale && compareAtPrice
          ? Math.round(((compareAtPrice - effectivePrice) / compareAtPrice) * 100)
          : 0,
      inStock,
      stock: stockQty,
      categoryIds: Array.from(catIds),
      brandId,
      brandName,
      isBestseller: bestsellerIds.includes(id),
      isFeatured: Boolean(p.is_featured || p.featured),
      thumbnail: rawImgs[0] || "",
      images: rawImgs.slice(0, 6),
      variants,
      options: Array.isArray(optionsRaw) ? optionsRaw : [],
      createdAt: p.created_at || null,
    };
  });

  console.log("5. Converting ALL product images, brand logos, categories, banners, videos & articles to local WebP...");

  const productImgUrls = new Set();
  for (const prod of products) {
    if (prod.thumbnail) productImgUrls.add(prod.thumbnail);
    for (const img of prod.images.slice(0, 4)) {
      productImgUrls.add(img);
    }
  }
  console.log(`   Unique product images to convert: ${productImgUrls.size}`);

  let doneCount = 0;
  await runPool(Array.from(productImgUrls), 10, async (url) => {
    await downloadToWebp(url, PROD_IMG_DIR, "/images/products", 760, 78);
    doneCount++;
    if (doneCount % 100 === 0 || doneCount === productImgUrls.size) {
      console.log(`   Converted ${doneCount}/${productImgUrls.size} product images...`);
    }
  });

  for (const prod of products) {
    if (prod.thumbnail) {
      prod.thumbnail = await downloadToWebp(prod.thumbnail, PROD_IMG_DIR, "/images/products", 760, 78);
    }
    const mapped = [];
    for (const img of prod.images.slice(0, 4)) {
      const local = await downloadToWebp(img, PROD_IMG_DIR, "/images/products", 760, 78);
      if (local && !mapped.includes(local)) mapped.push(local);
    }
    prod.images = mapped.length > 0 ? mapped : prod.thumbnail ? [prod.thumbnail] : [];
  }

  // Deduplicate brands with identical lowercase names (e.g. Marukome / MARUKOME) while keeping real product counts
  const brands = [];
  for (const b of brandsRaw) {
    const localImg = b.image
      ? await downloadToWebp(b.image, BRAND_IMG_DIR, "/images/brands", 360, 82)
      : null;
    const count = products.filter(
      (p) =>
        p.brandId === Number(b.id) ||
        p.brandName.toLowerCase() === cleanText(b.name).toLowerCase()
    ).length;
    brands.push({
      id: Number(b.id),
      name: cleanText(b.name),
      image: localImg,
      count: Math.max(Number(b.product_count || 0), count),
    });
  }

  const brandDuplicateNames = new Set([
    "blendy",
    "fujiya",
    "marukome",
    "kewpie",
    "otafuku",
    "kikkoman",
    "itsuki",
    "vermont",
  ]);
  const categories = [];
  for (const c of categoriesRaw) {
    const cleanName = cleanText(c.name);
    const normalizedKey = cleanName.replace(/[^\p{L}\p{N}]+/gu, "").toLowerCase();
    const isBrandShortcut = brandDuplicateNames.has(normalizedKey);
    const localImg = c.image
      ? await downloadToWebp(c.image, CAT_IMG_DIR, "/images/categories", 420, 82)
      : null;
    const children = (c.children || []).map((ch) => ({
      id: Number(ch.id),
      name: cleanText(ch.name),
      count: products.filter((p) => p.categoryIds.includes(Number(ch.id))).length,
    }));
    const count = products.filter((p) => p.categoryIds.includes(Number(c.id))).length;
    categories.push({
      id: Number(c.id),
      name: cleanName,
      image: localImg,
      count,
      isBrandShortcut,
      children,
    });
  }

  const shopLogo = shop?.logo
    ? await downloadToWebp(shop.logo, MEDIA_IMG_DIR, "/images/media", 400, 86)
    : null;

  const aboutImage = aboutData.image
    ? await downloadToWebp(aboutData.image, MEDIA_IMG_DIR, "/images/media", 1200, 82)
    : null;

  const banners = [];
  for (const b of bannersRes?.data || []) {
    if (!b?.image) continue;
    const localImg = await downloadToWebp(b.image, MEDIA_IMG_DIR, "/images/media", 1400, 82);
    banners.push({
      id: Number(b.id),
      image: localImg,
      position: b.position || "home_top",
      url: b.url || b.link || null,
    });
  }

  const articles = [];
  for (const post of postsRes?.data || []) {
    const localImg = post.image
      ? await downloadToWebp(post.image, MEDIA_IMG_DIR, "/images/media", 1000, 82)
      : null;
    let bodyText = stripHtml(post.body || post.content || post.summary || "");
    if (!bodyText && post.id) {
      try {
        const detail = await fetchJson(`${API_BASE}/storefront/posts/${SHOP_ID}/${post.id}`);
        bodyText = stripHtml(detail?.data?.body || detail?.body || "");
      } catch {
        // ignore
      }
    }
    articles.push({
      id: Number(post.id),
      title: cleanText(post.title),
      summary: cleanText(post.summary || bodyText.slice(0, 220)),
      body: bodyText,
      image: localImg,
      createdAt: post.created_at || null,
    });
  }

  const productPriceById = new Map(products.map((p) => [p.id, p.price]));
  const videos = [];
  for (const v of videosRes?.data || []) {
    const imgs = parseJsonSafe(v.images, []);
    const thumbRaw =
      v.thumbnail || v.poster || imgs[0]?.url || (typeof imgs[0] === "string" ? imgs[0] : null);
    const localThumb = thumbRaw
      ? await downloadToWebp(thumbRaw, MEDIA_IMG_DIR, "/images/media", 700, 80)
      : null;
    const pid = v.product_id ? Number(v.product_id) : v.id ? Number(v.id) : null;
    const matchedPrice = pid && productPriceById.has(pid) ? productPriceById.get(pid) : 0;
    videos.push({
      id: Number(v.id || v.product_id || videos.length + 1),
      productId: pid,
      name: cleanText(v.name || v.title || "Япон бүтээгдэхүүний танилцуулга"),
      price: Math.round(Number(v.sale_price || v.price || matchedPrice || 0)),
      videoUrl: v.product_video_url || v.video_url || v.video || v.url || null,
      thumbnail: localThumb,
    });
  }

  const catalog = {
    importedAt: new Date().toISOString(),
    source: SHOP_URL,
    shopId: SHOP_ID,
    shop: {
      name: cleanText(shop?.name || "Ази маркет"),
      logo: shopLogo,
      phone: cleanText(shop?.phone || "85405050"),
      email: cleanText(shop?.email || "azimarketmanager@gmail.com"),
      address: cleanText(shop?.address || ""),
      description: cleanText(shop?.description || ""),
      facebookUrl: shop?.facebook_url || "https://www.facebook.com/Azimarket",
      instagramUrl: shop?.instagram_url || "https://www.instagram.com/Azimarket",
      youtubeUrl: shop?.youtube_url || "https://www.youtube.com/azimarket",
      deliveryRule: cleanText(shop?.delivery_rule || ""),
      paymentRule: cleanText(shop?.payment_rule || ""),
      deliveryOptions: shop?.delivery_options || [],
    },
    about: {
      ...aboutData,
      image: aboutImage,
    },
    stats: {
      totalProducts: products.length,
      inStockProducts: products.filter((p) => p.inStock).length,
      saleProducts: products.filter((p) => p.discountPercent > 0).length,
      totalCategories: categories.filter((c) => !c.isBrandShortcut).length,
      totalBrands: brands.length,
      totalVideos: videos.length,
      totalArticles: articles.length,
    },
    bestsellerIds,
    banners,
    categories,
    brands,
    videos,
    articles,
    products,
  };

  const outFile = path.join(DATA_DIR, "catalog.json");
  fs.writeFileSync(outFile, JSON.stringify(catalog, null, 2), "utf-8");

  console.log("DONE! Catalog summary:");
  console.log(JSON.stringify(catalog.stats, null, 2));
}

main().catch((err) => {
  console.error("IMPORT FAILED:", err);
  process.exit(1);
});
