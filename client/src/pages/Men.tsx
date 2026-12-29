import collectionMenImg from "../assets/images/optimized/collection-men-480.webp";
import { ProductCatalogView } from "../components/catalog/ProductCatalogView";
import { BackButton } from "../components/common/BackButton";
import { Button } from "../components/common/Button";
import { Container } from "../components/common/Container";
import { PageHero } from "../components/common/PageHero";

const MEN_SHORTCUTS = [
  { label: "All Clothing", to: "/men/clothing" },
  { label: "Shirts", to: "/men/clothing/shirts" },
  { label: "T-shirts", to: "/men/clothing/t-shirts" },
  { label: "Trousers", to: "/men/clothing/trousers" },
  { label: "Jeans", to: "/men/clothing/jeans" },
  { label: "Shoes", to: "/men/footwear/shoes" },
  { label: "Watches", to: "/men/accessories/watches" },
  { label: "Sunglasses", to: "/men/accessories/sunglasses" },
] as const;

export function Men() {
  return (
    <>
      <PageHero
        eyebrow="Department · Men"
        title="Menswear"
        description="Structured outerwear, relaxed poplin shirting, pleated trousers, footwear, and accessories."
        backButton={<BackButton fallbackTo="/" />}
      />

      <section className="py-7 sm:py-9 lg:rounded-b-[32px]">
        <Container>
          {/* Compact Department Shortcut Strip */}
          <div className="mb-7 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:gap-6">
            <div className="aspect-[4/5] w-20 shrink-0 overflow-hidden bg-ivory-soft sm:w-24">
              <img
                src={collectionMenImg}
                alt="Menswear editorial"
                className="h-full w-full object-cover object-top"
              />
            </div>

            <div>
              <p className="editorial-label mb-2 text-[0.62rem] text-olive">
                Quick Categories
              </p>
              <div className="flex flex-wrap gap-2">
                {MEN_SHORTCUTS.map((link) => (
                  <Button key={link.to} to={link.to} variant="outline">
                    {link.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <ProductCatalogView gender="men" pageSize={15} />
        </Container>
      </section>
    </>
  );
}
