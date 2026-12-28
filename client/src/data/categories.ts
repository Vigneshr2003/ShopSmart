import menShirts480 from "../assets/images/optimized/men-shirts-480.webp";
import menTshirts480 from "../assets/images/optimized/men-tshirts-480.webp";
import catTrousers480 from "../assets/images/optimized/cat-trousers-480.webp";
import catTrousers768 from "../assets/images/optimized/cat-trousers-768.webp";
import catShoes480 from "../assets/images/optimized/cat-shoes-480.webp";
import catShoes768 from "../assets/images/optimized/cat-shoes-768.webp";
import womenDresses480 from "../assets/images/optimized/women-dresses-480.webp";
import womenDresses768 from "../assets/images/optimized/women-dresses-768.webp";
import womenTops480 from "../assets/images/optimized/women-tops-480.webp";
import womenTops768 from "../assets/images/optimized/women-tops-768.webp";
import womenShirts480 from "../assets/images/optimized/women-shirts-480.webp";
import womenShirts768 from "../assets/images/optimized/women-shirts-768.webp";
import womenBags480 from "../assets/images/optimized/women-bags-480.webp";
import womenSunglasses480 from "../assets/images/optimized/women-sunglasses-480.webp";
import type { CategoryTile, Department } from "../types/category.types";

/**
 * Department-accurate categories.
 * Every photograph strictly matches its gender and category destination.
 * Two menswear accessory categories without standalone studio imagery yet
 * use honest editorial placeholder frames instead of misleading photos.
 */
export const CATEGORIES_BY_DEPARTMENT: Record<
  Department,
  readonly CategoryTile[]
> = {
  men: [
    {
      id: "men-shirts",
      department: "men",
      name: "Shirts",
      description: "Crisp poplin & tailored collars",
      href: "/men/clothing/shirts",
      image: menShirts480,
      alt: "Men's warm ivory poplin button-down shirt layered beneath a dark wool overcoat",
      imgPosition: "object-top",
    },
    {
      id: "men-tshirts",
      department: "men",
      name: "T-shirts",
      description: "Dense organic cotton tees",
      href: "/men/clothing/t-shirts",
      image: menTshirts480,
      alt: "Men's warm ivory heavyweight crewneck tee styled beneath an olive overshirt",
      imgPosition: "object-center",
    },
    {
      id: "men-trousers",
      department: "men",
      name: "Trousers & Pants",
      description: "Pleated wool & wide silhouettes",
      href: "/men/clothing/trousers",
      image: catTrousers768,
      srcSet: `${catTrousers480} 480w, ${catTrousers768} 768w`,
      alt: "Men's charcoal double-pleat wide-leg wool trousers",
      imgPosition: "object-center",
    },
    {
      id: "men-shoes",
      department: "men",
      name: "Shoes",
      description: "Minimal calfskin loafers",
      href: "/men/footwear/shoes",
      image: catShoes768,
      srcSet: `${catShoes480} 480w, ${catShoes768} 768w`,
      alt: "Handmade matte charcoal-black leather penny loafers on pale limestone",
      imgPosition: "object-center",
    },
    {
      id: "men-watches",
      department: "men",
      name: "Watches",
      description: "Minimal dress & daily watches",
      href: "/men/accessories/watches",
      alt: "Men's Watches category",
      placeholderIcon: "watch",
    },
    {
      id: "men-sunglasses",
      department: "men",
      name: "Sunglasses",
      description: "UV-protective acetate frames",
      href: "/men/accessories/sunglasses",
      alt: "Men's Sunglasses category",
      placeholderIcon: "sunglasses",
    },
  ],
  women: [
    {
      id: "women-dresses",
      department: "women",
      name: "Dresses",
      description: "Fluid column silhouettes",
      href: "/women/clothing/dresses",
      image: womenDresses768,
      srcSet: `${womenDresses480} 480w, ${womenDresses768} 768w`,
      alt: "Women's sleeveless muted olive linen midi column dress",
      imgPosition: "object-top",
    },
    {
      id: "women-tops",
      department: "women",
      name: "Tops",
      description: "Sculpted fine-gauge knits",
      href: "/women/clothing/tops",
      image: womenTops768,
      srcSet: `${womenTops480} 480w, ${womenTops768} 768w`,
      alt: "Women's warm ivory fine-ribbed mock-neck knit top",
      imgPosition: "object-top",
    },
    {
      id: "women-shirts",
      department: "women",
      name: "Shirts",
      description: "Relaxed cotton poplin",
      href: "/women/clothing/shirts",
      image: womenShirts768,
      srcSet: `${womenShirts480} 480w, ${womenShirts768} 768w`,
      alt: "Women's relaxed warm ivory cotton poplin button-down shirt",
      imgPosition: "object-top",
    },
    {
      id: "women-bags",
      department: "women",
      name: "Bags",
      description: "Structured olive leather",
      href: "/women/accessories/bags",
      image: womenBags480,
      alt: "Women's structured muted olive full-grain leather top-handle bag",
      imgPosition: "object-center",
    },
    {
      id: "women-shoes",
      department: "women",
      name: "Shoes",
      description: "Minimal leather footwear",
      href: "/women/footwear/shoes",
      image: catShoes768,
      srcSet: `${catShoes480} 480w, ${catShoes768} 768w`,
      alt: "Minimal matte charcoal leather penny loafers on pale travertine",
      imgPosition: "object-center",
    },
    {
      id: "women-sunglasses",
      department: "women",
      name: "Sunglasses",
      description: "Sculptural acetate frames",
      href: "/women/accessories/sunglasses",
      image: womenSunglasses480,
      alt: "Woman wearing sculptural matte charcoal rectangular acetate sunglasses",
      imgPosition: "object-top",
    },
  ],
};
