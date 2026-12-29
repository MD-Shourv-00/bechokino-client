import type {
  ListingCondition,
  PageMeta,
  SellerListingStatus,
  SellerOrderStatus,
} from "@/types/seller-dashboard"

export type { ListingCondition, PageMeta, SellerListingStatus, SellerOrderStatus }

export type PaymentStatus = "unpaid" | "paid" | "failed"

export type SellerApplicationStatus = "pending" | "approved" | "rejected"

export interface BuyerSellerSummary {
  id: string
  name: string
  businessName: string
  image: string | null
}

export interface BuyerOrderListing {
  id: string
  title: string
  image: string | null
  price: number
  condition: ListingCondition
  location: string
}

export interface BuyerOrder {
  id: string
  status: SellerOrderStatus
  paymentStatus: PaymentStatus
  amount: number
  shippingAddress: unknown
  createdAt: string | null
  updatedAt: string | null
  listing: BuyerOrderListing | null
  seller: BuyerSellerSummary | null
}

export interface BuyerPayment {
  id: string
  orderId: string
  transactionId: string
  amount: number
  currency: string
  paymentMethod: string
  status: "pending" | "paid" | "failed"
  stripeSessionId: string
  stripePaymentIntentId: string | null
  createdAt: string | null
  updatedAt: string | null
}

export interface PaymentVerification {
  verified: boolean
  sessionId: string
  orderId: string
  payment: BuyerPayment | null
  order: BuyerOrder
}

export interface BuyerOverview {
  totalOrders: number
  pendingOrders: number
  completedOrders: number
  wishlistCount: number
  recentOrders: BuyerOrder[]
}

export interface WishlistListing {
  id: string
  title: string
  description: string
  images: string[]
  price: number
  categoryId: string
  condition: ListingCondition
  location: string
  status: SellerListingStatus
  createdAt: string | null
}

export interface BuyerReview {
  id: string
  orderId: string
  rating: number
  comment: string
  createdAt: string | null
  listing: { id: string; title: string; image: string | null } | null
  seller: { name: string; businessName: string } | null
}

export interface ReviewInput {
  orderId: string
  rating: number
  comment: string
}

export interface SellerApplication {
  id: string
  businessName: string
  businessDescription: string
  nidOrDocument: string
  status: SellerApplicationStatus
  reviewedAt: string | null
  createdAt: string | null
}

export interface SellerApplicationState {
  role: string
  sellerStatus: string | null
  application: SellerApplication | null
}

export interface SellerApplicationInput {
  businessName: string
  businessDescription: string
  nidOrDocument: string
}

export interface BuyerProfile {
  id: string
  name: string
  email: string
  image: string | null
  phone: string
  address: string
  role: string
  sellerStatus: string | null
}

export interface BuyerProfileUpdate {
  name?: string
  image?: string
  phone?: string
  address?: string
}
