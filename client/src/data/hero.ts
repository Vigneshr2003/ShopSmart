import heroMen1200 from "../assets/images/optimized/hero-men-1200.webp";
import heroMen1920 from "../assets/images/optimized/hero-men-1920.webp";
import heroMenMob480 from "../assets/images/optimized/hero-men-mobile-480.webp";
import heroMenMob768 from "../assets/images/optimized/hero-men-mobile-768.webp";
import heroWomen1200 from "../assets/images/optimized/hero-women-1200.webp";
import heroWomen1920 from "../assets/images/optimized/hero-women-1920.webp";
import heroWomenMob480 from "../assets/images/optimized/hero-women-mobile-480.webp";
import heroWomenMob768 from "../assets/images/optimized/hero-women-mobile-768.webp";

export interface HeroSlideConfig {
  readonly id: "men" | "women";
  readonly index: string;
  readonly departmentLabel: string;
  readonly eyebrow: string;
  readonly headlineLines: readonly string[];
  readonly description: string;
  readonly ctaLabel: string;
  readonly ctaTo: string;
  readonly secondaryCtaLabel: string;
  readonly secondaryCtaTo: string;
  readonly desktopImage: string;
  readonly desktopSrcSet: string;
  readonly mobileImage: string;
  readonly mobileSrcSet: string;
  readonly alt: string;
  readonly textAlign: "left" | "center";
  readonly textColorClass: string;
  readonly mutedColorClass: string;
  readonly overlayClass: string;
  readonly desktopObjectPosition: string;
  readonly mobileObjectPosition: string;
}

export const HERO_SLIDES: readonly HeroSlideConfig[] = [
  {
    id: "men",
    index: "01",
    departmentLabel: "Men",
    eyebrow: "Men · New Season",
    headlineLines: ["Elevated", "Menswear."],
    description:
      "Shop relaxed wool overshirts, crisp cotton shirts, and tailored pleated trousers.",
    ctaLabel: "Shop Men",
    ctaTo: "/men",
    secondaryCtaLabel: "Shop Women",
    secondaryCtaTo: "/women",
    desktopImage: heroMen1920,
    desktopSrcSet: `${heroMen1200} 1200w, ${heroMen1920} 1344w`,
    mobileImage: heroMenMob768,
    mobileSrcSet: `${heroMenMob480} 480w, ${heroMenMob768} 768w`,
    alt: "Male model wearing an olive wool overshirt and charcoal pleated trousers",
    textAlign: "left",
    textColorClass: "text-ivory",
    mutedColorClass: "text-ivory/88",
    overlayClass:
      "bg-gradient-to-t from-charcoal/78 via-charcoal/25 to-charcoal/10 lg:bg-gradient-to-r lg:from-charcoal/70 lg:via-charcoal/28 lg:to-transparent",
    desktopObjectPosition: "lg:object-[72%_25%]",
    mobileObjectPosition: "object-top",
  },
  {
    id: "women",
    index: "02",
    departmentLabel: "Women",
    eyebrow: "Women · New Season",
    headlineLines: ["Modern", "Essentials."],
    description:
      "Explore tailored trench coats, breathable linen dresses, and everyday leather bags.",
    ctaLabel: "Shop Women",
    ctaTo: "/women",
    secondaryCtaLabel: "Shop Men",
    secondaryCtaTo: "/men",
    desktopImage: heroWomen1920,
    desktopSrcSet: `${heroWomen1200} 1200w, ${heroWomen1920} 1344w`,
    mobileImage: heroWomenMob768,
    mobileSrcSet: `${heroWomenMob480} 480w, ${heroWomenMob768} 768w`,
    alt: "Female model wearing a warm ivory tailored trench coat and holding an olive leather bag",
    textAlign: "left",
    textColorClass: "text-ivory",
    mutedColorClass: "text-ivory/88",
    overlayClass:
      "bg-gradient-to-t from-charcoal/78 via-charcoal/28 to-charcoal/10 lg:bg-gradient-to-r lg:from-charcoal/70 lg:via-charcoal/28 lg:to-transparent",
    desktopObjectPosition: "lg:object-[74%_20%]",
    mobileObjectPosition: "object-top",
  },
] as const;
