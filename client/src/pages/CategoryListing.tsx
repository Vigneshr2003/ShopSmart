import { useParams } from "react-router-dom";
import type { Department } from "../types/category.types";
import type {
  ProductCategory,
  ProductSubcategory,
} from "../types/product.types";
import { ProductCatalogView } from "../components/catalog/ProductCatalogView";
import { BackButton } from "../components/common/BackButton";
import { Button } from "../components/common/Button";
import { Container } from "../components/common/Container";
import { PageHero } from "../components/common/PageHero";

interface CategoryListingProps {
  readonly department: Department;
}

const VALID_CATEGORIES = new Set<ProductCategory>([
  "clothing",
  "footwear",
  "accessories",
]);

const VALID_SUBCATEGORIES = new Set<ProductSubcategory>([
  "shirts",
  "t-shirts",
  "trousers",
  "jeans",
  "shoes",
  "watches",
  "sunglasses",
  "dresses",
  "tops",
  "bags",
]);

function formatSegment(value: string): string {
  return value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function CategoryListing({ department }: CategoryListingProps) {
  const { category = "", subcategory } = useParams<{
    category: string;
    subcategory?: string;
  }>();

  const departmentLabel = department === "men" ? "Men" : "Women";
  const validCategory = VALID_CATEGORIES.has(category as ProductCategory)
    ? (category as ProductCategory)
    : undefined;
  const validSubcategory =
    subcategory && VALID_SUBCATEGORIES.has(subcategory as ProductSubcategory)
      ? (subcategory as ProductSubcategory)
      : undefined;

  const isInvalidRoute =
    !validCategory || (Boolean(subcategory) && !validSubcategory);

  const heading = validSubcategory
    ? formatSegment(validSubcategory)
    : validCategory
      ? `All ${formatSegment(validCategory)}`
      : formatSegment(category || "Collection");

  return (
    <>
      <PageHero
        eyebrow={`${departmentLabel}${validCategory ? ` · ${formatSegment(validCategory)}` : ""}`}
        title={heading}
        description={
          validSubcategory
            ? `Browse ${departmentLabel.toLowerCase()}'s ${formatSegment(validSubcategory).toLowerCase()}.`
            : `Explore all ${departmentLabel.toLowerCase()}'s ${formatSegment(category).toLowerCase()}.`
        }
        backButton={<BackButton fallbackTo={`/${department}`} />}
      />

      <section className="py-7 sm:py-9 lg:rounded-b-[32px]">
        <Container>
          {isInvalidRoute ? (
            <div className="border border-border bg-surface px-6 py-12 text-center">
              <p className="font-display text-[1.35rem] font-semibold text-charcoal">
                Category not found
              </p>
              <p className="mt-1.5 text-[0.88rem] text-muted">
                Browse all available {departmentLabel.toLowerCase()} products instead.
              </p>
              <div className="mt-5">
                <Button to={`/${department}`} variant="primary" showArrow>
                  View {departmentLabel}
                </Button>
              </div>
            </div>
          ) : (
            <ProductCatalogView
              gender={department}
              category={validCategory}
              subcategory={validSubcategory}
              pageSize={15}
            />
          )}

          <div className="mt-8 border-t border-border pt-5">
            <Button to={`/${department}`} variant="ghost" showArrow>
              Back to {departmentLabel}
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
