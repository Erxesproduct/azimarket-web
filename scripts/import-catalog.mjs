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

function extractNuxtState(html) {
  const match = html.match(
    /<script type="application\/json" data-nuxt-data="nuxt-app"[^>]*>([\s\S]*?)<\/script>/
  );
  if (!match) {
    throw new Error("Could not find Nuxt payload script");
  }
  const arr = JSON.parse(match[1]);
  const cache = new Map();
  function resolve(idx, depth = 0) {
    if (depth > 40) return null;
    if (typeof idx !== "number" || idx < 0 || idx >= arr.length) return idx;
    if (cache.has(idx)) return cache.get(idx);
    const val = arr[idx];
    if (val === null || typeof val !== "object") return val;
    if (Array.isArray(val)) {
      if (
        val.length === 2 &&
        typeof val[0] === "string" &&
        ["Reactive", "ShallowReactive", "Ref", "ShallowRef", "Set"].includes(val[0])
      ) {
        const out = resolve(val[1], depth + 1);
        cache.set(idx, out);
        return out;
      }
      const out = [];
      cache.set(idx, out);
      for (const item of val) {
        out.push(typeof item === "number" ? resolve(item, depth + 1) : item);
      }
      return out;
    }
    const out = {};
    cache.set(idx, out);
    for (const [k, v] of Object.entries(val)) {
      out[k] = typeof v === "number" ? resolve(v, depth + 1) : v;
    }
    return out;
  }
  return resolve(0);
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

  console.log("2. Fetching home page & page 1 of azimarket.mn...");
  const [homeHtml, page1Html] = await Promise.all([
    fetchHtml(`${SHOP_URL}/`),
    fetchHtml(`${SHOP_URL}/products?page=1`),
  ]);

  const homePayload = extractNuxtState(homeHtml);
  const page1Payload = extractNuxtState(page1Html);
  const homeData = homePayload?.data || {};
  const page1Data = page1Payload?.data || {};

  // Find shop, categories, brands, bestsellers, products in payload
  let shop = null;
  let categoriesRaw = [];
  let brandsRaw = [];
  let bestsellerIds = [];
  let totalCount = 0;
  let perPage = 24;

  for (const val of Object.values(homeData)) {
    if (val && typeof val === "object") {
      if (val.id === SHOP_ID && val.name) shop = val;
      if (Array.isArray(val) && val[0]?.children !== undefined && val[0]?.name) {
        categoriesRaw = val;
      }
      if (Array.isArray(val) && val.length > 0 && val[0]?.id && val[0]?.name && "logo" in val[0] === false && val[0]?.image && typeof val[0]?.count === "number") {
        // check brands
      }
    }
  }

  // Also check pinia state
  const piniaHome = homePayload?.pinia || {};
  for (const store of Object.values(piniaHome)) {
    if (!store || typeof store !== "object") continue;
    if (store.shop?.id === SHOP_ID) shop = store.shop;
    if (Array.isArray(store.categories) && store.categories.length > categoriesRaw.length) {
      categoriesRaw = store.categories;
    }
    if (Array.isArray(store.brands) && store.brands.length > brandsRaw.length) {
      brandsRaw = store.brands;
    }
    if (Array.isArray(store.bestsellerIds) && store.bestsellerIds.length > bestsellerIds.length) {
      bestsellerIds = store.bestsellerIds;
    }
  }

  // Inspect page1 payload for products & pagination
  const productMap = new Map();

  function collectProductsFromPayload(payload) {
    const pools = [
      ...Object.values(payload?.data || {}),
      ...Object.values(payload?.pinia || {}),
    ];
    for (const block of pools) {
      if (!block || typeof block !== "object") continue;
      if (typeof block.totalCount === "number" && block.totalCount > totalCount) {
        totalCount = block.totalCount;
      }
      if (typeof block.perPage === "number" && block.perPage > 0) {
        perPage = block.perPage;
      }
      if (Array.isArray(block.brands) && block.brands.length > brandsRaw.length) {
        brandsRaw = block.brands;
      }
      if (Array.isArray(block.categories) && block.categories.length > categoriesRaw.length) {
        categoriesRaw = block.categories;
      }
      if (Array.isArray(block.bestsellerIds) && block.bestsellerIds.length > bestsellerIds.length) {
        bestsellerIds = block.bestsellerIds;
      }
      const lists = [
        block.products,
        block.items,
        block.list,
        block.bestsellers,
        block.featuredProducts,
        block.newProducts,
        Array.isArray(block) ? block : null,
      ];
      for (const list of lists) {
        if (!Array.isArray(list)) continue;
        for (const item of list) {
          if (item && typeof item === "object" && item.id && item.name && ("price" in item || "sale_price" in item)) {
            productMap.set(Number(item.id), item);
          }
        }
      }
    }
  }

  collectProductsFromPayload(homePayload);
  collectProductsFromPayload(page1Payload);

  const totalPages = Math.max(1, Math.ceil((totalCount || 310) / (perPage || 24)));
  console.log(`   Found totalCount=${totalCount}, perPage=${perPage}, totalPages=${totalPages}, page1 products=${productMap.size}`);

  console.log("3. Fetching remaining product listing pages (2.." + totalPages + ")...");
  const pageNums = [];
  for (let p = 2; p <= totalPages; p++) pageNums.push(p);

  await runPool(pageNums, 4, async (page) => {
    const html = await fetchHtml(`${SHOP_URL}/products?page=${page}`);
    const payload = extractNuxtState(html);
    collectProductsFromPayload(payload);
  });

  console.log(`   Collected ${productMap.size} unique products from all listing pages.`);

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
      const aboutPayload = extractNuxtState(aboutHtml);
      for (const val of Object.values(aboutPayload?.data || {})) {
        if (val && typeof val === "object" && (val.code === "about" || val.body)) {
          aboutData = {
            title: cleanText(val.name || "Azi Market | Since 1999"),
            body: stripHtml(val.body || ""),
            image: val.image || null,
          };
        }
      }
    } catch {
      // fallback to default
    }
  }

  // Fetch category product memberships if products don't carry category_ids
  const sampleProd = Array.from(productMap.values())[0];
  console.log("   Sample product keys:", Object.keys(sampleProd || {}).join(", "));

  // Map category_id -> product IDs and brand_id -> product IDs
  // Separate main product categories vs brand-duplicate categories
  const brandNameSet = new Set(
    brandsRaw.map((b) => cleanText(b.name).toLowerCase())
  );

  // Check if product objects already have categories/category_id/brand_id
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
  console.log("   Products include category info directly:", hasProdCat);

  const categoryProductMap = new Map();
  if (!hasProdCat) {
    console.log("   Fetching category pages to map product categories accurately...");
    const allCatIds = [];
    for (const c of categoriesRaw) {
      allCatIds.push({ id: c.id, name: c.name });
      for (const ch of c.children || []) {
        allCatIds.push({ id: ch.id, name: ch.name });
      }
    }
    await runPool(allCatIds, 4, async (cat) => {
      try {
        const html = await fetchHtml(`${SHOP_URL}/products?category=${cat.id}`);
        const payload = extractNuxtState(html);
        const ids = new Set();
        for (const block of [...Object.values(payload?.data || {}), ...Object.values(payload?.pinia || {})]) {
          if (!block || typeof block !== "object") continue;
          const list = block.products || block.items || (Array.isArray(block) ? block : null);
          if (!Array.isArray(list)) continue;
          for (const it of list) {
            if (it?.id && it?.name) ids.add(Number(it.id));
          }
        }
        categoryProductMap.set(Number(cat.id), Array.from(ids));
      } catch {
        // skip
      }
    });
  }

  // Build normalized categories (preserve real hierarchy, separate pure brand-tag categories if needed)
  const categoryById = new Map();
  const childToParent = new Map();
  for (const cat of categoriesRaw) {
    categoryById.set(Number(cat.id), cat);
    for (const ch of cat.children || []) {
      categoryById.set(Number(ch.id), ch);
      childToParent.set(Number(ch.id), Number(cat.id));
    }
  }

  const brandById = new Map();
  for (const b of brandsRaw) {
    brandById.set(Number(b.id), b);
  }

  // Build products array first (before image conversion)
  const rawProducts = Array.from(productMap.values()).sort((a, b) => Number(b.id) - Number(a.id));

  // Normalize products
  const products = rawProducts.map((p) => {
    const id = Number(p.id);
    const price = Math.round(Number(p.price || 0));
    const salePriceRaw = p.sale_price !== null && p.sale_price !== undefined ? Math.round(Number(p.sale_price)) : null;
    const hasSale =
      salePriceRaw !== null &&
      salePriceRaw > 0 &&
      price > 0 &&
      salePriceRaw < price;

    const effectivePrice = hasSale ? salePriceRaw : price;
    const compareAtPrice = hasSale ? price : null;

    // Parse images
    const rawImgs = [];
    const parsedImages = parseJsonSafe(p.images, []);
    if (Array.isArray(parsedImages)) {
      for (const entry of parsedImages) {
        if (typeof entry === "string" && entry.startsWith("http")) rawImgs.push(entry);
        else if (entry?.url && typeof entry.url === "string") rawImgs.push(entry.url);
      }
    }
    if (p.thumbnail && typeof p.thumbnail === "string" && p.thumbnail.startsWith("http") && !rawImgs.includes(p.thumbnail)) {
      rawImgs.unshift(p.thumbnail);
    }
    if (p.image && typeof p.image === "string" && p.image.startsWith("http") && !rawImgs.includes(p.image)) {
      rawImgs.unshift(p.image);
    }

    // Categories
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
    // Add parent categories for any matched child category
    for (const cid of Array.from(catIds)) {
      const parentId = childToParent.get(cid);
      if (parentId) catIds.add(parentId);
    }

    const brandId = p.brand_id ? Number(p.brand_id) : p.brand?.id ? Number(p.brand.id) : null;
    const brandName = brandId && brandById.has(brandId)
      ? cleanText(brandById.get(brandId).name)
      : cleanText(p.brand?.name || "");

    const stockQty =
      typeof p.stock === "number"
        ? p.stock
        : typeof p.quantity === "number"
        ? p.quantity
        : typeof p.remaining === "number"
        ? p.remaining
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
        name: cleanText(v.name || v.title || (Array.isArray(v.options) ? v.options.join(" / ") : "Үндсэн")),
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

  console.log("5. Converting ALL product images, brand logos, category icons, banners, videos & articles to local WebP...");

  // Collect all unique product image URLs (first 2 gallery images + thumbnail per product, or all up to 4)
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

  // Replace product URLs with local WebP paths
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

  // Convert brand logos
  const brands = [];
  for (const b of brandsRaw) {
    const localImg = b.image
      ? await downloadToWebp(b.image, BRAND_IMG_DIR, "/images/brands", 360, 82)
      : null;
    const count = products.filter(
      (p) =>
        p.brandId === Number(b.id) ||
        p.brandName.toLowerCase() === cleanText(b.name).toLowerCase() ||
        p.name.toLowerCase().includes(cleanText(b.name).toLowerCase())
    ).length;
    brands.push({
      id: Number(b.id),
      name: cleanText(b.name),
      image: localImg,
      count: Math.max(Number(b.count || 0), count),
    });
  }

  // Convert category icons & compute real product counts
  const categories = [];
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

  // Convert shop logo, about image, banners, articles, video thumbnails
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
    // Try fetching full post body if missing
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
      summary: cleanText(post.summary || bodyText.slice(0, 200)),
      body: bodyText,
      image: localImg,
      createdAt: post.created_at || null,
    });
  }

  const videos = [];
  for (const v of videosRes?.data || []) {
    const imgs = parseJsonSafe(v.images, []);
    const thumbRaw = v.thumbnail || v.poster || imgs[0]?.url || (typeof imgs[0] === "string" ? imgs[0] : null);
    const localThumb = thumbRaw
      ? await downloadToWebp(thumbRaw, MEDIA_IMG_DIR, "/images/media", 700, 80)
      : null;
    videos.push({
      id: Number(v.id || v.product_id || videos.length + 1),
      productId: v.product_id ? Number(v.product_id) : v.id ? Number(v.id) : null,
      name: cleanText(v.name || v.title || "Япон бүтээгдэхүүний танилцуулга"),
      price: Math.round(Number(v.sale_price || v.price || 0)),
      videoUrl: v.video_url || v.video || v.url || null,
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
