export type NavTab = 'discover' | 'new' | 'men' | 'women';

export type SortOption = 'featured' | 'price-asc' | 'price-desc';

export interface CartItem {
  id: string;
  sizeMl: number;
  quantity: number;
  pickedSampleIds?: string[];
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
    pickedSampleNames?: string[];
  }>;
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: 'stripe' | 'paypal' | 'venmo' | 'apple_cash';
  paymentSummary: string;
  shippingName?: string;
  shippingStreet?: string;
  shippingApt?: string;
  shippingCity?: string;
  shippingState?: string;
  shippingZip?: string;
  shippingCountry?: string;
  shippingAddress?: string;
  emailSent?: boolean;
  estimatedDispatch: string;
}

export type CheckoutTarget = {
  mode: 'bag' | 'single';
  items: CartItem[];
};

export interface OwnerSourcingEntry {
  store: string;
  url: string;
  buyPrice: number;
  sizeLabel: string;
  note?: string;
}

export interface PreLaunchRequestRecord {
  requestId: string;
  createdAt: string;
  name: string;
  contact: string;
  contactType: 'email' | 'phone';
  fragranceName: string;
  catalogId?: string;
  sizeOption: string;
  quantity: number;
  notes?: string;
  status: 'pending' | 'ordered' | 'ready';
  emailSent: boolean;
}

export interface FragranceReview {
  id: string;
  productId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}
