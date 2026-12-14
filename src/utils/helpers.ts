// ==========================================
// UTILS - Hàm tiện ích dùng chung
// ==========================================

/**
 * Định dạng số tiền sang VNĐ
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(price);
}

/**
 * Tính phần trăm giảm giá
 */
export function calcDiscount(original: number, current: number): number {
  return Math.round(((original - current) / original) * 100);
}

/**
 * Render các ngôi sao đánh giá
 */
export function renderStars(rating: number): string {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}
