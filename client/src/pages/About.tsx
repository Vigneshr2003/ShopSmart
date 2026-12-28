import { AboutHero } from "../components/about/AboutHero";
import { BrandPhilosophy } from "../components/about/BrandPhilosophy";
import { EverydayStyle } from "../components/about/EverydayStyle";
import { ExploreCollections } from "../components/about/ExploreCollections";
import { OurStory } from "../components/about/OurStory";
import { ShoppingExperience } from "../components/about/ShoppingExperience";

/**
 * ShopSmart About page structured as a six-beat editorial narrative:
 * Hero -> Our Story -> Charcoal Philosophy -> Everyday Style -> Experience -> Explore Collections.
 */
export function About() {
  return (
    <>
      <AboutHero />
      <OurStory />
      <BrandPhilosophy />
      <EverydayStyle />
      <ShoppingExperience />
      <ExploreCollections />
    </>
  );
}
