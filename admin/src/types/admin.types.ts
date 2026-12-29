export type ProductGender = "men" | "women" | "unisex";
export type ProductCategory = "clothing" | "footwear" | "accessories";
export type ProductSubcategory =
  | "shirts"
  | "t-shirts"
  | "trousers"
  | "jeans"
  | "shoes"
  | "watches"
  | "sunglasses"
  | "dresses"
  | "tops"
  | "bags";

export const CATEGORY_SUBCATEGORIES: Record<
  ProductCategory,
  readonly ProductSubcategory[]
> = {
  clothing: ["shirts", "t-shirts", "trousers", "jeans", "dresses", "tops"],
  footwear: ["shoes"],
  accessories: ["watches", "sunglasses", "bags"],
};

export interface ProductVariant {
  id?: string;
  sku: string;
  color: string | null;
  size: string | null;
  stock: number;
}

export interface Product {
  id: string;
  sku: string;
  slug: string;
  title: string;
  description: string;
  brand: string;
  gender: ProductGender;
  category: ProductCategory;
  subcategory: ProductSubcategory;
  price: number;
  salePrice: number;
  discountPercentage: number;
  stock: number;
  colors: string[];
  sizes: string[];
  variants: ProductVariant[];
  thumbnail: string;
  images: string[];
  isFeatured: boolean;
  isTrending: boolean;
  isNewArrival: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus =
  | "Placed"
  | "Confirmed"
  | "Processing"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

export const ORDER_STATUSES: readonly OrderStatus[] = [
  "Placed",
  "Confirmed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

export type PaymentMethod = "COD" | "RAZORPAY";
export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded"
  | "cancelled";

export interface OrderItem {
  productId: string;
  variantId: string;
  variantSku: string;
  productSlug: string;
  title: string;
  brand: string;
  image: string;
  color: string | null;
  size: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  customer: { name: string; email: string };
  items: OrderItem[];
  itemCount: number;
  shippingAddress: {
    fullName: string;
    mobileNumber: string;
    pinCode: string;
    houseNumber: string;
    street: string;
    city: string;
    state: string;
    addressType: string;
  };
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  listSubtotal: number;
  subtotal: number;
  totalDiscount: number;
  deliveryFee: number;
  totalAmount: number;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  cancellationReason: string | null;
  createdAt: string;
}

export interface LowStockVariant {
  productId: string;
  productTitle: string;
  brand?: string;
  productSku?: string;
  slug: string;
  thumbnail: string;
  variantId: string;
  variantSku: string;
  color: string | null;
  size: string | null;
  stock: number;
}

export interface AdminOverviewData {
  kpis: {
    totalRevenue: number;
    codPendingRevenue: number;
    totalOrders: number;
    pendingOrders: number;
    activeProducts: number;
    totalCustomers: number;
    lowStockVariants: number;
    outOfStockVariants: number;
  };
  salesChart: { date: string; label: string; revenue: number; orders: number }[];
  recentOrders: AdminOrder[];
  lowStockAlerts: LowStockVariant[];
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "client" | "admin";
  isVerified: boolean;
  orderCount: number;
  totalSpent: number;
  createdAt: string;
}

export interface AdminPayment {
  id: string;
  orderId?: string;
  orderNumber?: string;
  customer?: { name: string; email: string };
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  currency: "INR";
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  signatureVerified: boolean;
  source: string;
  failureReason: string | null;
  rawStatus: string | null;
  verifiedAt: string | null;
  createdAt: string;
}
