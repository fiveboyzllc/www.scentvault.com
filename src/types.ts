export type NavTab = 'discover' | 'men' | 'women';

export type SortOption = 'featured' | 'price-asc' | 'price-desc';

export interface CartItem {
  id: string;
  sizeMl: number;
  quantity: number;
}

export interface OrderConfirmation {
  orderId: string;
  createdAt: string;
  maskedContact: string;
  channel: 'email' | 'sms';
  items: Array<{
    id: string;
    name: string;
    house: string;
    sizeMl: number;
    sizeLabel: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: 'card' | 'paypal' | 'venmo' | 'apple_cash';
  paymentSummary: string;
  shippingName?: string;
  shippingAddress?: string;
  estimatedDispatch: string;
}

export type CheckoutTarget = {
  mode: 'bag' | 'single';
  items: CartItem[];
};
