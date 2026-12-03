export type ServicePageContent = {
  slug: string;
  title: string;
  description: string;
  introduction: string;
  detailHeading: string;
  details: string[];
  keywords: string[];
  image: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
  relatedSlugs: string[];
};

export const servicePages: ServicePageContent[] = [
  {
    slug: "bulk-clothing-apparel",
    title: "Bulk Clothing & Apparel Manufacturing",
    description:
      "Explore Armstrong SVT's bulk clothing and apparel manufacturing: jackets, golf shirts, T-shirts, knitwear and customised apparel. Orders start at 1,000 units.",
    introduction:
      "Armstrong SVT lists bulk clothing orders of 1,000 units and above, including jackets, golf shirts, T-shirts, hats, beanies, ties, jerseys, knitwear, cardigans, scarves and other customised apparel.",
    detailHeading: "Apparel products",
    details: [
      "Bulk orders of 1,000 units and above",
      "Jackets, golf shirts and T-shirts",
      "Hats, beanies, ties and scarves",
      "Jerseys, knitwear and cardigans",
      "Other customised apparel",
    ],
    keywords: [
      "bulk clothing manufacturing",
      "apparel manufacturing",
      "customised clothing",
      "golf shirts and T-shirts",
      "bulk jackets and knitwear",
    ],
    image: {
      src: "/media-optimized/images/photo-stories/WhatsApp%20Image%202026-11-09%20at%2010.36.24.jpeg.webp",
      alt: "Person wearing an Armstrong SVT branded knit shirt",
      width: 960,
      height: 1280,
    },
    relatedSlugs: ["branding-printing", "custom-bags", "blankets-textiles"],
  },
  {
    slug: "footwear-leather-products",
    title: "Custom Footwear & Leather Products",
    description:
      "Armstrong SVT lists corporate and casual shoes, customised footwear, leather bags and accessories, wallets, belts and sandals.",
    introduction:
      "The footwear and leather-products range includes corporate and casual shoes, leather bags and accessories, wallets, belts, sandals and customised footwear.",
    detailHeading: "Footwear and leather capabilities",
    details: [
      "Corporate and casual shoes",
      "Customised footwear and sandals",
      "Leather bags and accessories",
      "Wallets and belts",
    ],
    keywords: [
      "custom footwear",
      "corporate shoes",
      "casual shoes",
      "leather products",
      "leather bags and accessories",
    ],
    image: {
      src: "/media-optimized/images/footwear/sneakers.jpg.webp",
      alt: "Pink and black custom sneakers arranged together",
      width: 1305,
      height: 988,
    },
    relatedSlugs: ["custom-bags", "bulk-clothing-apparel", "branding-printing"],
  },
  {
    slug: "custom-bags",
    title: "Custom & Promotional Bags",
    description:
      "Explore Armstrong SVT's school, church, sling, travel, cooler, corporate and promotional bag options.",
    introduction:
      "Armstrong SVT lists school, church and sling bags alongside travel, cooler, corporate and promotional bags.",
    detailHeading: "Bag types",
    details: [
      "School, church and sling bags",
      "Travel and cooler bags",
      "Corporate and promotional bags",
      "Leather bags and accessories",
    ],
    keywords: [
      "custom bags",
      "promotional bags",
      "corporate bags",
      "school and travel bags",
      "custom bag manufacturing",
    ],
    image: {
      src: "/media-optimized/images/bags/bag.jpg.webp",
      alt: "Custom bag from the Armstrong SVT product collection",
      width: 1024,
      height: 937,
    },
    relatedSlugs: ["blankets-textiles", "branding-printing", "footwear-leather-products"],
  },
  {
    slug: "blankets-textiles",
    title: "Custom Blankets & Textiles",
    description:
      "Armstrong SVT offers branded and customised blankets, including single-sided and double-sided options, and other customised textile products.",
    introduction:
      "The listed textile range includes branded and customised blankets, single-sided and double-sided blankets, and other customised textile products.",
    detailHeading: "Blanket and textile options",
    details: [
      "Branded and customised blankets",
      "Single-sided and double-sided blankets",
      "Other customised textile products",
      "Dye-sublimation printing",
    ],
    keywords: [
      "custom blankets",
      "branded blankets",
      "custom textiles",
      "dye-sublimation printing",
      "blanket manufacturing",
    ],
    image: {
      src: "/media-optimized/images/bags-after/WhatsApp%20Image%202026-11-14%20at%2018.01.53%20(1).jpeg.webp",
      alt: "Stack of custom-branded blankets and a bag ready for delivery",
      width: 1536,
      height: 1536,
    },
    relatedSlugs: ["branding-printing", "custom-bags", "bulk-clothing-apparel"],
  },
  {
    slug: "branding-printing",
    title: "Embroidery, Printing & Product Branding",
    description:
      "Armstrong SVT lists embroidery, dye-sublimation and DTF printing, corporate and promotional branding, and customised product development.",
    introduction:
      "Branding and production capabilities listed by Armstrong SVT include embroidery, dye-sublimation printing, Direct-to-Film (DTF) printing, corporate and promotional branding, and customised product development.",
    detailHeading: "Branding and production capabilities",
    details: [
      "Embroidery",
      "Dye-sublimation printing",
      "Direct-to-Film (DTF) printing",
      "Corporate and promotional branding",
      "Customised product development",
    ],
    keywords: [
      "embroidery services",
      "dye-sublimation printing",
      "DTF printing",
      "corporate branding",
      "promotional product branding",
    ],
    image: {
      src: "/media-optimized/images/photo-stories/WhatsApp%20Image%202026-11-11%20at%2015.41.43.jpeg.webp",
      alt: "Printed textile and branded bag beside a production printer",
      width: 963,
      height: 1280,
    },
    relatedSlugs: ["bulk-clothing-apparel", "blankets-textiles", "custom-bags"],
  },
];
