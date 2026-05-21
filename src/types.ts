export interface LookbookItem {
  id: string;
  image: string;
  type: "full" | "half";
}

export interface ColorOptionGroup {
  id: string;
  name: string;
  images: [string, string]; // [Front Image, Detail Image]
}

export interface DetailCutItem {
  id: string;
  image: string;
  type: "full" | "half";
}

export interface SpecItem {
  id: string;
  name: string;
  value: string;
}

export interface DetailPageState {
  // Section 1: Auth Guarantee
  guaranteeTitle: string;
  guaranteeSub: string;
  guaranteeBadgeText: string;
  guaranteeBadgeSub: string;
  guaranteeDesc: string;

  // Section 2: Hero
  heroBrand: string;
  heroTitle: string;
  heroHooks: string[];
  heroImage: string;

  // Section 3: Name & Subtitle
  pageProductName: string;
  pageProductDesc: string;

  // Section 4: Point 1 Feature
  feature1Title: string;
  feature1Desc: string;
  feature1Image: string;

  // Section 5: Styling Lookbook
  lookbookItems: LookbookItem[];

  // Section 6: Point 2 Feature
  feature2Title: string;
  feature2Desc: string;
  feature2Image: string;

  // Section 7: Options
  colorOptions: ColorOptionGroup[];

  // Section 8: Detail Cuts
  detailCuts: DetailCutItem[];

  // Section 9: Specification & Sizes
  specs: SpecItem[];
  sizes: string[];
  noticeCs: string;
}

export interface AiInputState {
  brandName: string;
  productName: string;
  targetAudience: string;
  keywords: string;
  point1: string;
  point2: string;
}
