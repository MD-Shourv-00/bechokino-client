export type SellerListingStatus =
  | "pending"
  | "approved"
  | "active"
  | "rejected"
  | "sold"

export type SellerOrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded"

export type ListingCondition = "new" | "like-new" | "used" | "refurbished"

export interface PageMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface SellerListing {
  id: string
  title: string
  description: string
  images: string[]
  price: number
  categoryId: string
  condition: ListingCondition
  location: string
  status: SellerListingStatus
  isFeatured: boolean
  views: number
  createdAt: string | null
  updatedAt: string | null
}

export interface SellerOverview {
  totalListings: number
  activeListings: number
  pendingListings: number
  rejectedListings: number
  soldListings: number
  totalOrders: number
  pendingOrders: number
  completedOrders: number
  totalRevenue: number
  monthlyRevenue: number
}

export interface SellerOrder {
  id: string
  listingId: string
  status: SellerOrderStatus
  paymentStatus: "unpaid" | "paid" | "failed" | "refunded"
  amount: number
  createdAt: string | null
  updatedAt: string | null
  buyer: {
    name: string
    phone?: string | null
  }
  listing: {
    id: string
    title: string
    image: string | null
    price: number
  } | null
  shippingAddress?: unknown
}

export interface SellerAnalytics {
  monthlySales: Array<{ month: string; paidOrders: number }>
  monthlyRevenue: Array<{ month: string; revenue: number }>
  orderStatusDistribution: Array<{ status: SellerOrderStatus; orders: number }>
  bestSellingListings: Array<{
    listingId: string
    title: string
    image: string | null
    unitsSold: number
    revenue: number
  }>
  recentSales: SellerOrder[]
}

export interface SellerProfile {
  id: string
  name: string
  email: string
  image: string | null
  role: string
  sellerStatus: string | null
  businessName: string
  businessDescription: string
  phone: string
  address: string
}

export interface ListingInput {
  title: string
  description: string
  images: string[]
  price: number
  categoryId: string
  condition: ListingCondition
  location: string
}

export type ListingUpdate = Partial<ListingInput>

export interface SellerProfileUpdate {
  businessName?: string
  businessDescription?: string
  phone?: string
  address?: string
}
