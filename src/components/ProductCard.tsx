// ==========================================
// PRODUCT CARD COMPONENT
// Hiển thị thông tin một sản phẩm dạng thẻ
// ==========================================

import React from 'react';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';
import { formatPrice, calcDiscount } from '../utils/helpers';
import { categoryNames } from '../data/products';
import '../styles/productcard.css';

interface ProductCardProps {
  product: Product;
  onViewDetail: (product: Product) => void;
  onQuickView?: (product: Product) => void;
  onToast: (msg: string) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onViewDetail,
  onQuickView,
  onToast,
}) => {
  const { addItem, isWishlisted, toggleWishlist } = useCart();
  const liked = isWishlisted(product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!product.inStock) return;
    addItem(product);
    onToast(`✅ Đã thêm "${product.name}" vào giỏ hàng!`);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    const added = toggleWishlist(product.id);
    onToast(added ? `❤️ Đã thêm "${product.name}" vào yêu thích` : `💔 Đã bỏ khỏi yêu thích`);
  };

  const discount = product.originalPrice
    ? calcDiscount(product.originalPrice, product.price)
    : 0;

  const renderStars = (rating: number) => {
    const full = Math.floor(rating);
    const half = rating % 1 >= 0.5;
    const empty = 5 - full - (half ? 1 : 0);
    return (
      <span className="stars">
        {'★'.repeat(full)}
        {half ? '✩' : ''}
        {'☆'.repeat(empty)}
      </span>
    );
  };

  return (
    <div className="product-card" onClick={() => onViewDetail(product)}>
      {/* Image */}
      <div className="product-image-wrap">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              `https://placehold.co/400x400/BBDEFB/1565C0?text=${encodeURIComponent(product.name.slice(0, 12))}`;
          }}
        />

        {/* Badge */}
        {product.badge && (
          <div className="product-badge">
            <span className={`badge badge-${product.badge}`}>
              {product.badge === 'sale' ? '🔥 SALE' : product.badge === 'new' ? '✨ MỚI' : '⚡ HOT'}
            </span>
          </div>
        )}

        {/* Wishlist btn */}
        <button
          className={`product-wishlist ${liked ? 'liked' : ''}`}
          onClick={handleToggleWishlist}
          title={liked ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
          style={{ color: liked ? 'var(--danger)' : undefined }}
        >
          {liked ? '❤️' : '🤍'}
        </button>

        {/* Out of stock */}
        {!product.inStock && (
          <div className="out-of-stock-overlay">Hết hàng</div>
        )}

        {/* Quick view */}
        <button
          className="btn-quick-view"
          onClick={(e) => {
            e.stopPropagation();
            if (onQuickView) {
              onQuickView(product);
            } else {
              onViewDetail(product);
            }
          }}
        >
          👁 Xem nhanh
        </button>
      </div>

      {/* Info */}
      <div className="product-info">
        <div className="product-category">{categoryNames[product.category] || product.category}</div>
        <div className="product-name">{product.name}</div>

        {/* Rating */}
        <div className="product-rating">
          {renderStars(product.rating)}
          <span style={{ color: 'var(--gray-700)', fontWeight: 600, fontSize: '0.8rem' }}>
            {product.rating}
          </span>
          <span className="product-rating-count">({product.reviewCount.toLocaleString()})</span>
        </div>

        {/* Price */}
        <div className="product-pricing">
          <span className="product-price">{formatPrice(product.price)}</span>
          {product.originalPrice && (
            <>
              <span className="product-original-price">{formatPrice(product.originalPrice)}</span>
              <span className="product-discount">-{discount}%</span>
            </>
          )}
        </div>
      </div>

      {/* Add to cart */}
      <div className="product-actions">
        <button
          className="btn-add-cart"
          onClick={handleAddToCart}
          disabled={!product.inStock}
        >
          {product.inStock ? '🛒 Thêm vào giỏ' : '❌ Hết hàng'}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
