import collectionWomenImg from "../assets/images/optimized/collection-women-480.webp";
import { ProductCatalogView } from "../components/catalog/ProductCatalogView";
import { BackButton } from "../components/common/BackButton";
import { Button } from "../components/common/Button";
import { Container } from "../components/common/Container";
import { PageHero } from "../components/common/PageHero";

const WOMEN_SHORTCUTS = [
  { label: "All Clothing", to: "/women/clothing" },
  { label: "Dresses", to: "/women/clothing/dresses" },
  { label: "Tops", to: "/women/clothing/tops" },
  { label: "Shirts", to: "/women/clothing/shirts" },
  { label: "Shoes", to: "/women/footwear/shoes" },
  { label: "Bags", to: "/women/accessories/bags" },
  { label: "Sunglasses", to: "/women/accessories/sunglasses" },
] as const;

export function Women() {
  return (
    <>
      <PageHero
        eyebrow="Department · Women"
        title="Womenswear"
        description="Warm ivory linens, tailored shirts, knitwear, footwear, bags, and sunglasses."
        backButton={<BackButton fallbackTo="/" />}
      />

      <section className="py-7 sm:py-9 lg:rounded-b-[32px]">
        <Container>
          {/* Compact Department Shortcut Strip */}
          <div className="mb-7 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:gap-6">
            <div className="aspect-[4/5] w-20 shrink-0 overflow-hidden bg-ivory-soft sm:w-24">
              <img
                src={collectionWomenImg}
                alt="Womenswear editorial"
                className="h-full w-full object-cover object-top"
              />
            </div>

            <div>
              <p className="editorial-label mb-2 text-[0.62rem] text-olive">
                Quick Categories
              </p>
              <div className="flex flex-wrap gap-2">
                {WOMEN_SHORTCUTS.map((link) => (
                  <Button key={link.to} to={link.to} variant="outline">
                    {link.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <ProductCatalogView gender="women" pageSize={15} />
        </Container>
      </section>
    </>
  );
}
