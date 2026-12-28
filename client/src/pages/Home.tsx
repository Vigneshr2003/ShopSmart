import { CustomerBenefits } from "../components/home/CustomerBenefits";
import { EditorialMarquee } from "../components/home/EditorialMarquee";
import { FeaturedCollections } from "../components/home/FeaturedCollections";
import { Hero } from "../components/home/Hero";
import { LookbookRibbon } from "../components/home/LookbookRibbon";
import { NewArrivals } from "../components/home/NewArrivals";
import { RecommendedProducts } from "../components/home/RecommendedProducts";
import { ShopByCategory } from "../components/home/ShopByCategory";

/**
 * Complete ShopSmart editorial homepage:
 * 1. Full-bleed campaign Hero (Men / Women carousel + mask wipe)
 * 2. Scroll-velocity reactive Editorial Marquee
 * 3. Scroll-scrubbed horizontal Lookbook Ribbon with center focus scaling
 * 4. Department-switched Shop by Category (Men / Women)
 * 5. Draggable New Arrivals carousel ("Fresh in.")
 * 6. Sticky Stacking Editorial Deck (Men's Edit, Women's Edit & Shop the Look)
 * 7. Curated Recommended Products grid ("Selected for you.")
 * 8. Customer Benefits strip (gliding over the rounded-sheet charcoal footer reveal)
 */
export function Home() {
  return (
    <>
      <Hero />
      <EditorialMarquee />
      <LookbookRibbon />
      <ShopByCategory />
      <NewArrivals />
      <FeaturedCollections />
      <RecommendedProducts />
      <CustomerBenefits />
    </>
  );
}
