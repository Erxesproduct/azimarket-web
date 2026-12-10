export interface ProductVariant {
  id: string;
  name: string;
  price: number;
  inStock: boolean;
}

export interface Product {
  id: number;
  slug: string;
  sku: string;
  name: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  discountPercent: number;
  inStock: boolean;
  stock: number;
  categoryIds: number[];
  brandId: number | null;
  brandName: string;
  isBestseller: boolean;
  isFeatured: boolean;
  thumbnail: string;
  images: string[];
  variants: ProductVariant[];
  options: unknown[];
  createdAt: string | null;
}

export interface CategoryChild {
  id: number;
  name: string;
  count: number;
}

export interface Category {
  id: number;
  name: string;
  image: string | null;
  count: number;
  isBrandShortcut: boolean;
  children: CategoryChild[];
}

export interface Brand {
  id: number;
  name: string;
  image: string | null;
  count: number;
}

export interface ProductVideo {
  id: number;
  productId: number | null;
  name: string;
  price: number;
  videoUrl: string | null;
  thumbnail: string | null;
}

export interface Article {
  id: number;
  title: string;
  summary: string;
  body: string;
  image: string | null;
  createdAt: string | null;
}

export interface Banner {
  id: number;
  image: string;
  position: string;
  url: string | null;
}

export interface ShopDeliveryOptionRaw {
  id: number;
  delivery_is_countryside: boolean;
  delivery_price_limit: string | null;
  delivery_price: string;
  delivery_title: string;
  delivery_description: string;
}

export interface CatalogData {
  importedAt: string;
  source: string;
  shopId: number;
  shop: {
    name: string;
    logo: string | null;
    phone: string;
    email: string;
    address: string;
    description: string;
    facebookUrl: string;
    instagramUrl: string;
    youtubeUrl: string;
    deliveryRule: string;
    paymentRule: string;
    deliveryOptions: ShopDeliveryOptionRaw[];
  };
  about: {
    title: string;
    body: string;
    image: string | null;
  };
  stats: {
    totalProducts: number;
    inStockProducts: number;
    saleProducts: number;
    totalCategories: number;
    totalBrands: number;
    totalVideos: number;
    totalArticles: number;
  };
  bestsellerIds: number[];
  banners: Banner[];
  categories: Category[];
  brands: Brand[];
  videos: ProductVideo[];
  articles: Article[];
  products: Product[];
}

export interface CartItem {
  productId: number;
  variantId?: string;
  variantName?: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  image: string;
  quantity: number;
  sku: string;
}

export type OrderStatusKey =
  | "pending_payment"
  | "payment_verified"
  | "packing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export interface LocalOrder {
  orderNumber: string;
  createdAt: string;
  status: OrderStatusKey;
  paymentMethod: "qpay_pending" | "bank_transfer";
  deliveryZoneId: string;
  deliveryZoneName: string;
  deliveryFee: number;
  subtotal: number;
  total: number;
  customer: {
    name: string;
    phone: string;
    email?: string;
    district?: string;
    address: string;
    notes?: string;
  };
  items: CartItem[];
}
