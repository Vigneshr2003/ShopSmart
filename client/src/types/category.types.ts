export type Department = "men" | "women";

export interface CategoryTile {
  readonly id: string;
  readonly department: Department;
  readonly name: string;
  readonly description: string;
  readonly href: string;
  readonly image?: string;
  readonly srcSet?: string;
  readonly alt: string;
  readonly placeholderIcon?: "watch" | "sunglasses";
  readonly imgPosition?: string;
}

export interface MegaMenuColumn {
  readonly heading: string;
  readonly links: readonly {
    readonly label: string;
    readonly to: string;
  }[];
}

export interface MegaMenuConfig {
  readonly id: Department;
  readonly label: string;
  readonly columns: readonly MegaMenuColumn[];
  readonly editorial: {
    readonly eyebrow: string;
    readonly title: string;
    readonly ctaLabel: string;
    readonly ctaTo: string;
    readonly image: string;
    readonly alt: string;
  };
}
