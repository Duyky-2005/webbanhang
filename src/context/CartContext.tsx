// ==========================================
// CONTEXT - Quản lý giỏ hàng, mã giảm giá & yêu thích (lưu localStorage)
// ==========================================

import {
  createContext,
  useContext,
  useReducer,
  useState,
  useEffect,
  type ReactNode,
} from 'react';
import type { CartItem, Product } from '../types';

interface CartState {
  items: CartItem[];
}

type CartAction =
  | { type: 'ADD_ITEM'; product: Product; quantity?: number }
  | { type: 'REMOVE_ITEM'; productId: number }
  | { type: 'UPDATE_QUANTITY'; productId: number; quantity: number }
  | { type: 'CLEAR_CART' };

interface CartContextType {
  state: CartState;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  couponCode: string;
  discountAmount: number;
  shippingFee: number;
  finalTotal: number;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  wishlistIds: number[];
  toggleWishlist: (productId: number) => boolean;
  isWishlisted: (productId: number) => boolean;
}

const CART_STORAGE_KEY = 'onlineshop_cart';
const COUPON_STORAGE_KEY = 'onlineshop_coupon';
const WISHLIST_STORAGE_KEY = 'onlineshop_wishlist';

const CartContext = createContext<CartContextType | undefined>(undefined);

function loadInitialCart(): CartState {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return { items: [] };
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? { items: parsed } : { items: [] };
  } catch {
    return { items: [] };
  }
}

function loadInitialWishlist(): number[] {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const qty = Math.max(1, action.quantity ?? 1);
      const existingItem = state.items.find((item) => item.product.id === action.product.id);
      if (existingItem) {
        return {
          ...state,
          items: state.items.map((item) =>
            item.product.id === action.product.id
              ? { ...item, quantity: item.quantity + qty }
              : item
          ),
        };
      }
      return {
        ...state,
        items: [...state.items, { product: action.product, quantity: qty }],
      };
    }
    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter((item) => item.product.id !== action.productId),
      };
    case 'UPDATE_QUANTITY':
      if (action.quantity <= 0) {
        return {
          ...state,
          items: state.items.filter((item) => item.product.id !== action.productId),
        };
      }
      return {
        ...state,
        items: state.items.map((item) =>
          item.product.id === action.productId ? { ...item, quantity: action.quantity } : item
        ),
      };
    case 'CLEAR_CART':
      return { ...state, items: [] };
    default:
      return state;
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, loadInitialCart);
  const [couponCode, setCouponCode] = useState<string>(
    () => localStorage.getItem(COUPON_STORAGE_KEY) || ''
  );
  const [wishlistIds, setWishlistIds] = useState<number[]>(loadInitialWishlist);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.items));
  }, [state.items]);

  useEffect(() => {
    if (couponCode) {
      localStorage.setItem(COUPON_STORAGE_KEY, couponCode);
    } else {
      localStorage.removeItem(COUPON_STORAGE_KEY);
    }
  }, [couponCode]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  const addItem = (product: Product, quantity = 1) =>
    dispatch({ type: 'ADD_ITEM', product, quantity });
  const removeItem = (productId: number) => dispatch({ type: 'REMOVE_ITEM', productId });
  const updateQuantity = (productId: number, quantity: number) =>
    dispatch({ type: 'UPDATE_QUANTITY', productId, quantity });
  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
    setCouponCode('');
  };

  const totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = state.items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  let discountAmount = 0;
  if (couponCode === 'GIAM10') {
    discountAmount = Math.min(totalPrice * 0.1, 500000);
  } else if (couponCode === 'SALE50K' && totalPrice >= 300000) {
    discountAmount = 50000;
  }

  const shippingFee =
    totalPrice === 0 || totalPrice >= 500000 || couponCode === 'FREESHIP' ? 0 : 30000;
  const finalTotal = Math.max(0, totalPrice - discountAmount) + shippingFee;

  const applyCoupon = (rawCode: string): { ok: boolean; message: string } => {
    const code = rawCode.trim().toUpperCase();
    if (!code) {
      return { ok: false, message: 'Vui lòng nhập mã giảm giá' };
    }
    if (code === 'GIAM10') {
      setCouponCode(code);
      return { ok: true, message: 'Đã áp dụng mã GIAM10 (giảm 10%, tối đa 500.000₫)!' };
    }
    if (code === 'SALE50K') {
      if (totalPrice < 300000) {
        return { ok: false, message: 'Mã SALE50K chỉ áp dụng cho đơn từ 300.000₫' };
      }
      setCouponCode(code);
      return { ok: true, message: 'Đã áp dụng mã SALE50K (giảm 50.000₫)!' };
    }
    if (code === 'FREESHIP') {
      setCouponCode(code);
      return { ok: true, message: 'Đã áp dụng mã FREESHIP (miễn phí vận chuyển)!' };
    }
    return { ok: false, message: 'Mã giảm giá không hợp lệ! Thử: GIAM10, SALE50K hoặc FREESHIP' };
  };

  const removeCoupon = () => setCouponCode('');

  const toggleWishlist = (productId: number): boolean => {
    let added = false;
    setWishlistIds((prev) => {
      if (prev.includes(productId)) {
        added = false;
        return prev.filter((id) => id !== productId);
      }
      added = true;
      return [...prev, productId];
    });
    return added;
  };

  const isWishlisted = (productId: number) => wishlistIds.includes(productId);

  return (
    <CartContext.Provider
      value={{
        state,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
        couponCode,
        discountAmount,
        shippingFee,
        finalTotal,
        applyCoupon,
        removeCoupon,
        wishlistIds,
        toggleWishlist,
        isWishlisted,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
