import type { Department } from "./category.types";

export interface ProductColorSwatch {
  readonly name: string;
  readonly hex: string;
}

export interface Product {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly subtitle: string;
  readonly department: Department | "unisex";
  readonly category: string;
  readonly priceINR: number;
  readonly image: string;
  readonly srcSet?: string;
  readonly hoverImage?: string;
  readonly alt: string;
  readonly imgPosition?: string;
  readonly colors: readonly ProductColorSwatch[];
  readonly isNewArrival?: boolean;
  readonly isRecommended?: boolean;
  readonly description: string;
  readonly composition: string;
  readonly sizes: readonly string[];
}

export interface LookItem {
  readonly productSlug: string;
  readonly role: string;
}
