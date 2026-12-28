import collectionWomenImg from "../assets/images/optimized/collection-women-768.webp";
import { PRODUCTS } from "../data/products";
import { Container } from "../components/common/Container";
import { ImageReveal } from "../components/common/ImageReveal";
import { PageHero } from "../components/common/PageHero";
import { ProductCard } from "../components/common/ProductCard";
import { Button } from "../components/common/Button";

export function Women() {
  const womensProducts = PRODUCTS.filter(
    (product) =>
      product.department === "women" || product.department === "unisex",
  );

  return (
    <>
      <PageHero
        eyebrow="Department · Women"
        title="Womenswear"
        description="Warm ivory linens, sculpted knitwear, and minimal leather accessories shaped with quiet poise."
        meta={`${womensProducts.length} Preview Pieces`}
      />

      <section className="py-14 sm:py-20">
        <Container>
          <div className="mb-14 grid grid-cols-1 items-center gap-8 border-b border-border pb-14 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <ImageReveal
                src={collectionWomenImg}
                alt="ShopSmart womenswear ivory linen dress editorial"
                aspectClass="aspect-[3/4]"
                imgClassName="object-top"
              />
            </div>
            <div className="lg:col-span-7 lg:pl-10">
              <p className="editorial-label text-olive">Browse by category</p>
              <h2 className="mt-3 font-display text-[clamp(2rem,4vw,3.2rem)] leading-[1.02] font-medium text-charcoal">
                Effortless drapery.
              </h2>
              <p className="mt-4 max-w-lg text-[0.96rem] leading-[1.7] text-muted">
                Lightweight department preview using local sample data. Full
                filtering, sorting, and live inventory will connect in a later
                phase.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button to="/women/clothing/dresses" variant="outline">
                  Dresses
                </Button>
                <Button to="/women/clothing/tops" variant="outline">
                  Tops
                </Button>
                <Button to="/women/footwear/shoes" variant="outline">
                  Shoes
                </Button>
                <Button to="/women/accessories/bags" variant="outline">
                  Bags
                </Button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {womensProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
