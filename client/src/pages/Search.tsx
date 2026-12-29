import { useSearchParams } from "react-router-dom";
import { OrganizedCategoryDirectory } from "../components/catalog/OrganizedCategoryDirectory";
import { ProductCatalogView } from "../components/catalog/ProductCatalogView";
import { BackButton } from "../components/common/BackButton";
import { Container } from "../components/common/Container";
import { PageHero } from "../components/common/PageHero";

export function Search() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";
  const isNewFilter = searchParams.get("sort") === "new";
  const showProductGrid = Boolean(query) || isNewFilter;

  return (
    <>
      <PageHero
        backButton={<BackButton fallbackTo="/" />}
        eyebrow="Catalogue"
        title={
          query
            ? `Results for "${query}"`
            : isNewFilter
              ? "New Arrivals"
              : "All Products"
        }
        description={
          showProductGrid
            ? "Search, filter, and sort across our complete men's, women's, and unisex collection."
            : "Browse men's and women's collections organized by category."
        }
      />

      <section className="py-7 sm:py-9 lg:rounded-b-[32px]">
        <Container>
          {showProductGrid ? (
            <ProductCatalogView
              showGenderFilter
              newArrival={isNewFilter ? true : undefined}
              pageSize={15}
            />
          ) : (
            <OrganizedCategoryDirectory />
          )}
        </Container>
      </section>
    </>
  );
}
