export type DealStatus = "active" | "paused" | "closed" | "expired";

export type Deal = {
  id: string;
  mlbId: string;
  title: string;
  price: number;
  originalPrice: number | null;
  thumbnail: string;
  pictures: string[];
  permalink: string;
  affiliateUrl: string;
  store: string;
  coupon: string;
  comment: string;
  category: string;
  categories: string[];
  shipping: string;
  status: DealStatus;
  featured: boolean;
  clicks: number;
  createdAt: string;
  updatedAt: string;
  source: "manual" | "auto";
};

export type Settings = {
  whatsappUrl: string;
  telegramUrl: string;
  instagramUrl: string;
  xUrl: string;
  featuredCouponCode: string;
  featuredCouponLabel: string;
  featuredCouponUrl: string;
  affiliateTag: string;
  huntTerms: string;
  autoHunt: boolean;
  maxDeals: number;
};

export type StoreData = {
  deals: Deal[];
  settings: Settings;
};
