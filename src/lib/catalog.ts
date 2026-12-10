import rawCatalog from "@/data/catalog.json";
import type {
  Article,
  Banner,
  Brand,
  CatalogData,
  Category,
  Product,
  ProductVideo,
} from "./types";

const catalog = rawCatalog as unknown as CatalogData;

export function getCatalog(): CatalogData {
  return catalog;
}

export function getProducts(): Product[] {
  return catalog.products;
}

export function getProductById(id: number): Product | undefined {
  return catalog.products.find((p) => p.id === id);
}

export function getMainCategories(): Category[] {
  return catalog.categories.filter((c) => !c.isBrandShortcut && c.count > 0);
}

export function getAllCategories(): Category[] {
  return catalog.categories;
}

export function getCategoryById(id: number): { id: number; name: string; parentId?: number } | undefined {
  for (const cat of catalog.categories) {
    if (cat.id === id) return { id: cat.id, name: cat.name };
    for (const ch of cat.children) {
      if (ch.id === id) return { id: ch.id, name: ch.name, parentId: cat.id };
    }
  }
  return undefined;
}

export function getBrands(): Brand[] {
  const seen = new Map<string, Brand>();
  for (const b of catalog.brands) {
    const key = b.name.trim().toLowerCase();
    const existing = seen.get(key);
    if (!existing || b.count > existing.count) {
      seen.set(key, b);
    }
  }
  return Array.from(seen.values()).sort((a, b) => b.count - a.count);
}

export function getBestsellers(limit = 8): Product[] {
  const idSet = new Set(catalog.bestsellerIds);
  const exact = catalog.products.filter((p) => idSet.has(p.id) && p.inStock);
  if (exact.length >= limit) return exact.slice(0, limit);
  const rest = catalog.products.filter((p) => !idSet.has(p.id) && p.inStock);
  return [...exact, ...rest].slice(0, limit);
}

export function getFeaturedDiscoveries(limit = 8): Product[] {
  // Hand-curated diverse mix across snacks, noodles, sauces, matcha/drinks, and lifestyle
  const primaryCatIds = [197114, 197117, 262145, 197116, 352905];
  const picked: Product[] = [];
  const used = new Set<number>();

  for (let round = 0; round < 3 && picked.length < limit; round++) {
    for (const cid of primaryCatIds) {
      if (picked.length >= limit) break;
      const candidate = catalog.products.find(
        (p) =>
          p.inStock &&
          p.thumbnail &&
          !used.has(p.id) &&
          p.categoryIds.includes(cid) &&
          (round === 0 ? p.isBestseller || p.discountPercent > 0 : true)
      );
      if (candidate) {
        used.add(candidate.id);
        picked.push(candidate);
      }
    }
  }

  for (const p of catalog.products) {
    if (picked.length >= limit) break;
    if (p.inStock && p.thumbnail && !used.has(p.id)) {
      used.add(p.id);
      picked.push(p);
    }
  }

  return picked;
}

export function getCategorySectionProducts(categoryId: number, limit = 8): Product[] {
  const inCat = catalog.products.filter((p) => p.categoryIds.includes(categoryId));
  const inStockFirst = [
    ...inCat.filter((p) => p.inStock && p.isBestseller),
    ...inCat.filter((p) => p.inStock && !p.isBestseller),
    ...inCat.filter((p) => !p.inStock),
  ];
  return inStockFirst.slice(0, limit);
}

export function getSaleProducts(limit = 8): Product[] {
  return catalog.products
    .filter((p) => p.discountPercent > 0 && p.inStock)
    .sort((a, b) => b.discountPercent - a.discountPercent)
    .slice(0, limit);
}

export function getRelatedProducts(product: Product, limit = 8): Product[] {
  const primaryCats = new Set(product.categoryIds);
  const scored = catalog.products
    .filter((p) => p.id !== product.id)
    .map((p) => {
      let score = 0;
      for (const cid of p.categoryIds) {
        if (primaryCats.has(cid)) score += 3;
      }
      if (product.brandId && p.brandId === product.brandId) score += 4;
      if (p.inStock) score += 2;
      if (p.isBestseller) score += 1;
      return { product: p, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((s) => s.product);
}

export function getVideos(): ProductVideo[] {
  return catalog.videos;
}

export function getArticles(): Article[] {
  return catalog.articles;
}

export function getBanners(): Banner[] {
  return catalog.banners;
}

export function getAbout() {
  return catalog.about;
}

export interface DrawerMeta {
  jpLabel: string;
  enTag: string;
  shortMn: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
}

const DRAWER_META: Record<number, DrawerMeta> = {
  197114: {
    jpLabel: "お菓子・スイーツ",
    enTag: "SWEET TREASURES",
    shortMn: "Амттан",
    accentBg: "#FCEEE9",
    accentBorder: "#E8C3B9",
    accentText: "#9E2B2B",
  },
  197117: {
    jpLabel: "ラーメン・麺・ご飯",
    enTag: "RAMEN & NOODLES",
    shortMn: "Гоймон, Будаа, Шөл",
    accentBg: "#FAF1E2",
    accentBorder: "#E5CFA9",
    accentText: "#8A561E",
  },
  197116: {
    jpLabel: "調味料・カレー",
    enTag: "PANTRY & SAUCES",
    shortMn: "Амтлагч & Бэлэн хүнс",
    accentBg: "#F3EDE2",
    accentBorder: "#D9C7AE",
    accentText: "#6B4E2E",
  },
  262145: {
    jpLabel: "抹茶・お茶・飲料",
    enTag: "MATCHA & DRINKS",
    shortMn: "Ундаа, цай, кофе",
    accentBg: "#EEF2E6",
    accentBorder: "#C8D4B2",
    accentText: "#4B5D32",
  },
  197118: {
    jpLabel: "漬物・ペースト",
    enTag: "PICKLES & PUREE",
    shortMn: "Даршилсан & Нухаш",
    accentBg: "#F4F0E6",
    accentBorder: "#DDD2BC",
    accentText: "#6D5B3E",
  },
  352905: {
    jpLabel: "健康・美容・日用品",
    enTag: "DAILY ESSENTIALS",
    shortMn: "Витамин, ахуй, гоо сайхан",
    accentBg: "#F5ECF0",
    accentBorder: "#DFC3CF",
    accentText: "#7C3B55",
  },
  197171: {
    jpLabel: "キッズセレクト",
    enTag: "KIDS SELECTION",
    shortMn: "Хүүхдийн бүтээгдэхүүн",
    accentBg: "#FDF4E6",
    accentBorder: "#EED5AE",
    accentText: "#8C5A1B",
  },
  197189: {
    jpLabel: "ヴィーガン・自然派",
    enTag: "VEGAN & PLANT",
    shortMn: "Vegan",
    accentBg: "#ECF3EA",
    accentBorder: "#BFD4B9",
    accentText: "#3C6238",
  },
  252532: {
    jpLabel: "ヘルス＆ビューティー",
    enTag: "HEALTH & BEAUTY",
    shortMn: "Эрүүл мэнд / Гоо сайхан",
    accentBg: "#F7EEF2",
    accentBorder: "#E0C4D1",
    accentText: "#833956",
  },
};

export function getDrawerMeta(categoryId: number, fallbackName: string): DrawerMeta {
  return (
    DRAWER_META[categoryId] || {
      jpLabel: "日本セレクト",
      enTag: "JAPAN DISCOVERY",
      shortMn: fallbackName,
      accentBg: "#F4EFE6",
      accentBorder: "#DECBB1",
      accentText: "#6B5233",
    }
  );
}
