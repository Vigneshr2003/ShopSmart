import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { PRODUCTS } from "../data/products";
import { Container } from "../components/common/Container";
import { PageHero } from "../components/common/PageHero";
import { ProductCard } from "../components/common/ProductCard";

export function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";

  const matches = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return PRODUCTS;
    }
    return PRODUCTS.filter(
      (product) =>
        product.name.toLowerCase().includes(trimmed) ||
        product.category.toLowerCase().includes(trimmed) ||
        product.subtitle.toLowerCase().includes(trimmed),
    );
  }, [query]);

  return (
    <>
      <PageHero
        eyebrow="Catalogue"
        title={query.trim() ? `Results for "${query.trim()}"` : "All Pieces"}
        description="Explore the local sample storefront catalogue. Backend search indexing will be introduced in a subsequent phase."
        meta={`${matches.length} Items`}
      />

      <section className="py-12 sm:py-16">
        <Container>
          <div className="mb-10 max-w-md">
            <label htmlFor="page-search" className="editorial-label mb-2 block text-[0.65rem] text-muted">
              Filter by keyword
            </label>
            <input
              id="page-search"
              type="search"
              value={query}
              onChange={(event) => {
                const next = event.target.value;
                setSearchParams(next ? { q: next } : {}, { replace: true });
              }}
              placeholder="Search shirts, linen, olive, loafer..."
              className="w-full border-b border-charcoal/30 bg-transparent py-2.5 text-[0.98rem] text-charcoal focus:border-olive focus:outline-none"
            />
          </div>

          {matches.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
              {matches.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <p className="py-12 text-[0.98rem] text-muted">
              No pieces matched your search. Try a broader term such as shirt,
              trousers, or dress.
            </p>
          )}
        </Container>
      </section>
    </>
  );
}
