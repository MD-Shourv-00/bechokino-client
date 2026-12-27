export type ListingCondition = "new" | "like-new" | "used" | "refurbished";

export interface MarketplaceListing {
  id: string;
  title: string;
  price: number;
  image: string;
  imageAlt: string;
  location: string;
  condition: ListingCondition;
  category: string;
  isFeatured: boolean;
  postedAt: string;
}

export type CategoryIconName =
  | "electronics"
  | "mobiles"
  | "vehicles"
  | "property"
  | "home"
  | "fashion"
  | "sports"
  | "others";

export interface MarketplaceCategory {
  id: string;
  name: string;
  slug: string;
  icon: CategoryIconName;
  itemCount: number;
}
