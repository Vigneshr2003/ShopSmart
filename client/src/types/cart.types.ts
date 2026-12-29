export interface CartItem {
  readonly productId: string;
  readonly variantId: string;
  readonly variantSku: string;
  readonly productSlug: string;
  readonly title: string;
  readonly brand: string;
  readonly image: string;
  readonly color: string | null;
  readonly size: string | null;
  readonly quantity: number;
  readonly unitPrice: number;
  readonly listPrice: number;
  readonly discountPercentage: number;
  readonly lineTotal: number;
  readonly availableStock: number;
  readonly isAvailable: boolean;
  readonly stockIssue: string | null;
  readonly addedAt: string;
}

export interface CartSummary {
  readonly items: readonly CartItem[];
  readonly itemCount: number;
  readonly subtotal: number;
  readonly listSubtotal: number;
  readonly totalDiscount: number;
  readonly currency: "INR";
  readonly hasStockIssues: boolean;
}
