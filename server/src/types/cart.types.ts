export interface CartItemDTO {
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
  listPrice: number;
  discountPercentage: number;
  lineTotal: number;
  availableStock: number;
  isAvailable: boolean;
  stockIssue: string | null;
  addedAt: string;
}

export interface CartSummaryDTO {
  items: CartItemDTO[];
  itemCount: number;
  subtotal: number;
  listSubtotal: number;
  totalDiscount: number;
  currency: "INR";
  hasStockIssues: boolean;
}
