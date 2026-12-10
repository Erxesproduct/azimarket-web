"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatMnt } from "@/lib/store-config";
import { useStore } from "@/lib/store-context";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const [hovered, setHovered] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const primaryImg = product.thumbnail || product.images[0] || "/images/hero-azimarket.webp";
  const secondaryImg = product.images.length > 1 ? product.images[1] : null;

  return (
    <article
      className="az-product-card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="az-product-media">
        <div className="az-product-badges">
          {product.discountPercent > 0 && (
            <span className="az-pill az-pill-sale">-{product.discountPercent}%</span>
          )}
          {product.isBestseller && product.inStock && (
            <span className="az-pill az-pill-best">ХИТ</span>
          )}
          {!product.inStock && <span className="az-pill az-pill-sold">Дууссан</span>}
        </div>

        <button
          type="button"
          className={`az-wish-btn ${wishlisted ? "active" : ""}`}
          aria-label={wishlisted ? "Хадгалснаас хасах" : "Хадгалах"}
          onClick={() => toggleWishlist(product.id)}
        >
          <Heart size={16} fill={wishlisted ? "currentColor" : "none"} />
        </button>

        <Link href={`/products/${product.id}`} aria-label={product.name}>
          <img
            src={hovered && secondaryImg ? secondaryImg : primaryImg}
            alt={product.name}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className="az-product-img az-product-img-primary"
          />
        </Link>
      </div>

      <div className="az-product-body">
        {product.brandName && <div className="az-product-brand">{product.brandName}</div>}

        <Link href={`/products/${product.id}`} className="az-product-title">
          {product.name}
        </Link>

        <div className="az-product-price-row">
          <span className="az-price-now">{formatMnt(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="az-price-old">{formatMnt(product.compareAtPrice)}</span>
          )}
        </div>

        <button
          type="button"
          className="az-add-btn"
          disabled={!product.inStock}
          onClick={() => addToCart(product, 1)}
        >
          <ShoppingBag size={15} />
          {product.inStock ? "Сагсанд нэмэх" : "Түр дууссан"}
        </button>
      </div>
    </article>
  );
}
