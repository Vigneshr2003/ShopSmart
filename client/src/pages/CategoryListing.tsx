import { useParams } from "react-router-dom";
import type { Department } from "../types/category.types";
import { PRODUCTS } from "../data/products";
import { Button } from "../components/common/Button";
import { Container } from "../components/common/Container";
import { PageHero } from "../components/common/PageHero";
import { ProductCard } from "../components/common/ProductCard";

interface CategoryListingProps {
  readonly department: Department;
}

function formatSegment(value: string): string {
  return value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function CategoryListing({ department }: CategoryListingProps) {
  const { category = "all", subcategory } = useParams<{
    category: string;
    subcategory?: string;
  }>();

  const heading = subcategory
    ? formatSegment(subcategory)
    : formatSegment(category);

  const departmentLabel = department === "men" ? "Men" : "Women";

  const filtered = PRODUCTS.filter((product) => {
    const matchesDepartment =
      product.department === department || product.department === "unisex";
    if (!matchesDepartment) {
      return false;
    }
    if (subcategory) {
      return product.category === subcategory;
    }
    return true;
  });

  const displayItems =
    filtered.length > 0
      ? filtered
      : PRODUCTS.filter(
          (product) =>
            product.department === department || product.department === "unisex",
        );

  return (
    <>
      <PageHero
        eyebrow={`${departmentLabel} · ${formatSegment(category)}`}
        title={heading}
        description={
          filtered.length > 0
            ? `Previewing ${filtered.length} curated ${departmentLabel.toLowerCase()} piece${filtered.length === 1 ? "" : "s"} in ${heading}.`
            : `No dedicated mock items exist yet for ${heading}; showing related ${departmentLabel.toLowerCase()} preview pieces below.`
        }
        meta="Category Preview"
      />

      <section className="py-14 sm:py-20">
        <Container>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {displayItems.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-14 border-t border-border pt-8">
            <Button to={`/${department}`} variant="ghost" showArrow>
              Back to {departmentLabel}
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
