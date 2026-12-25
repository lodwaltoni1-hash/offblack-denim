export type GarmentSize = '28' | '30' | '32' | '34' | '36';

export const ALL_SIZES: GarmentSize[] = ['28', '30', '32', '34', '36'];

export interface ProductGalleryImage {
  src: string;
  label: string;
  caption: string;
}

export interface ProductSpinFrame {
  deg: number;
  label: string;
  src: string;
}

export interface MeasurementRow {
  size: GarmentSize;
  waistIn: number;
  riseIn: number;
  thighIn: number;
  outseamIn: number;
  openingIn: number;
}

export interface ColorwayRef {
  slug: string;
  name: string;
  hex: string;
  image: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  sku: string;
  priceInr: number;
  comparePriceInr: number | null;
  currency: string;
  category: string;
  collections: string[];
  colorway: string;
  colorHex: string;
  availableColorways: ColorwayRef[];
  fabricSpec: string;
  fit: string;
  status: 'in_stock' | 'concept_preview';
  mediaType: 'concept_render_360' | 'reference_photo' | 'concept_wash_study';
  mediaDisclosure: string;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestseller: boolean;
  description: string;
  details: string[];
  careInstructions: string[];
  sizes: Record<GarmentSize, number>;
  totalStock: number;
  images: {
    front: string;
    back: string;
    side: string;
    gallery: ProductGalleryImage[];
    spinFrames: ProductSpinFrame[];
  };
  measurements: {
    unit: string;
    fitNote: string;
    rows: MeasurementRow[];
  };
  sortOrder?: number;
}

export interface CollectionMeta {
  slug: string;
  title: string;
  eyebrow: string;
  description: string;
  image: string;
}

export interface CartItem {
  id: string;
  ownerId: string;
  productId: string;
  size: GarmentSize;
  quantity: number;
  addedAt: string;
}

export interface WishlistItem {
  id: string;
  ownerId: string;
  productId: string;
  addedAt: string;
}

export interface StockAlert {
  id: string;
  ownerId: string;
  productId: string;
  size: GarmentSize;
  email: string;
  createdAt: string;
}

export interface OrderLineItem {
  productId: string;
  slug: string;
  name: string;
  colorway: string;
  sku: string;
  size: GarmentSize;
  quantity: number;
  unitPriceInr: number;
  lineTotalInr: number;
  image: string;
  mediaType: string;
}

export interface ShippingDetails {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export interface OrderRecord {
  id: string;
  ownerId: string;
  orderNumber: string;
  merchantTransactionId: string;
  items: OrderLineItem[];
  shipping: ShippingDetails;
  paymentMethod: 'PHONEPE' | 'UPI';
  customerUpiId?: string | null;
  paymentStatus: string;
  paymentNote: string;
  orderStatus: string;
  currency: string;
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
  inventoryRestored: boolean;
  utrReference?: string | null;
  utrSubmittedAt?: string | null;
  phonepeRedirectUrl?: string | null;
  upiIntentUri?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentConfig {
  currency: string;
  freeShippingThresholdInr: number;
  flatShippingInr: number;
  phonepeConfigured: boolean;
  phonepeEnv: 'PROD' | 'UAT' | null;
  upiVpaConfigured: boolean;
  merchantUpiName: string;
  livePaymentsEnabled: boolean;
  supportedMethods: {
    id: 'PHONEPE' | 'UPI';
    label: string;
    ready: boolean;
    description: string;
  }[];
}
