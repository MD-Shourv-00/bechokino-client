import type {
  ListingCondition,
  PageMeta,
  SellerListingStatus,
  SellerOrderStatus,
} from "@/types/seller-dashboard"

export type { ListingCondition, PageMeta, SellerListingStatus, SellerOrderStatus }

export type AdminOrderPaymentStatus = "unpaid" | "paid" | "failed" | "refunded"

export type AdminPaymentRecordStatus = "pending" | "paid" | "failed" | "refunded"

export type AdminSellerApplicationStatus = "pending" | "approved" | "rejected"

export type AdminRole = "seller" | "admin"

export interface AdminUser {
  id: string
  name: string
  email: string
  image: string | null
  phone: string
  address: string
  role: string
  sellerStatus: string | null
  businessName: string
  businessDescription: string
  isBanned: boolean
  createdAt: string | null
  updatedAt: string | null
}

export interface AdminListingSummary {
  id: string
  sellerId: string
  title: string
  image: string | null
  price: number
  status: SellerListingStatus
}

export interface AdminOrderParty {
  id: string
  name: string
  email: string
}

export interface AdminOrderSeller extends AdminOrderParty {
  businessName: string
}

export interface AdminOrder {
  id: string
  status: SellerOrderStatus
  paymentStatus: AdminOrderPaymentStatus
  amount: number
  createdAt: string | null
  updatedAt: string | null
  buyer: AdminOrderParty | null
  seller: AdminOrderSeller | null
  listing: AdminListingSummary | null
  shippingAddress?: unknown
}

export interface AdminUserDetail extends AdminUser {
  stats: {
    ordersAsBuyer: number
    ordersAsSeller: number
    listingsCount: number
    reviewsCount: number
    applicationsCount: number
  }
  recentOrders: AdminOrder[]
}

export interface AdminUserListQuery {
  page?: number
  limit?: number
  search?: string
  role?: string
  status?: string
}

export interface AdminTransaction {
  id: string
  transactionId: string
  orderId: string
  amount: number
  method: string
  status: AdminPaymentRecordStatus
  createdAt: string | null
  updatedAt: string | null
}

export interface AdminTransactionRow extends AdminTransaction {
  order: AdminOrder | null
}

export interface AdminTransactionDetail extends AdminTransaction {
  gatewayResponse: unknown
  order: AdminOrder | null
  payments: AdminTransaction[]
}

export interface AdminApplicationApplicant {
  id: string
  name: string
  email: string
  image: string | null
  role: string
  sellerStatus: string | null
  isBanned: boolean
  businessName: string
  businessDescription: string
}

export interface AdminSellerApplication {
  id: string
  userId: string
  businessName: string
  businessDescription: string
  nidOrDocument: string
  status: AdminSellerApplicationStatus
  rejectReason: string | null
  reviewedBy: string | null
  reviewedAt: string | null
  createdAt: string | null
  applicant: AdminApplicationApplicant | null
}

export interface AdminListing {
  id: string
  title: string
  description: string
  images: string[]
  price: number
  categoryId: string
  sellerId: string
  condition: ListingCondition
  location: string
  status: SellerListingStatus
  isFeatured: boolean
  views: number
  isDeleted: boolean
  rejectReason: string | null
  createdAt: string | null
  updatedAt: string | null
  seller: {
    id: string
    name: string
    email: string
    image: string | null
    businessName: string
    isBanned: boolean
  } | null
  category: {
    id: string
    name: string
    slug: string
    isActive: boolean
  } | null
}

export interface AdminCategory {
  id: string
  name: string
  slug: string
  description: string
  image: string
  isActive: boolean
  createdAt: string | null
  updatedAt: string | null
  listingCount: number
}

export interface AdminCategoryInput {
  name: string
  slug?: string
  description: string
  image: string
  isActive: boolean
}

export type AdminCategoryUpdate = Partial<AdminCategoryInput>

export interface AdminReview {
  id: string
  orderId: string
  listingId: string
  reviewerId: string
  sellerId: string
  rating: number
  comment: string
  createdAt: string | null
  listing: { id: string; title: string; image: string | null } | null
  reviewer: { id: string; name: string; email: string; image: string | null } | null
  seller: { id: string; name: string; businessName: string } | null
}

export interface AdminReviewDetail extends AdminReview {
  order: {
    id: string
    status: SellerOrderStatus
    paymentStatus: AdminOrderPaymentStatus
    amount: number
    createdAt: string | null
  } | null
}

export interface AdminOrderDetail extends AdminOrder {
  payments: AdminTransaction[]
  review: {
    id: string
    rating: number
    comment: string
    createdAt: string | null
  } | null
}

export interface AdminStats {
  totalUsers: number
  totalBuyers: number
  totalSellers: number
  totalAdmins: number
  bannedUsers: number
  pendingSellerApplications: number
  totalListings: number
  pendingListings: number
  approvedListings: number
  rejectedListings: number
  totalOrders: number
  totalRevenue: number
  users: {
    total: number
    buyers: number
    sellers: number
    admins: number
    banned: number
    approvedSellers: number
    pendingSellerAccounts: number
  }
  sellers: {
    approved: number
    pendingAccounts: number
    pendingApplications: number
    totalApplications: number
  }
  listings: {
    total: number
    pending: number
    approved: number
    active: number
    rejected: number
    sold: number
    featured: number
  }
  orders: {
    total: number
    statusDistribution: Array<{ status: SellerOrderStatus; count: number }>
  }
  payments: {
    totalTransactions: number
    paidOrders: number
  }
  reviews: {
    total: number
  }
  revenue: {
    totalVerified: number
    monthly: Array<{ month: string; revenue: number; paidOrders: number }>
  }
  monthlyOrders: Array<{ month: string; orders: number }>
  monthlyListings: Array<{ month: string; listings: number }>
  applicationTrends: Array<{
    month: string
    pending: number
    approved: number
    rejected: number
  }>
  popularCategories: Array<{
    categoryId: string
    name: string
    slug: string | null
    image: string | null
    listings: number
    activeListings: number
    soldListings: number
  }>
  recentUsers: AdminUser[]
  recentOrders: AdminOrder[]
  recentApplications: AdminSellerApplication[]
}

export interface AdminListResult<T> {
  items: T[]
  meta?: PageMeta
}

export type AdminQuery = Record<string, string | number | undefined>
