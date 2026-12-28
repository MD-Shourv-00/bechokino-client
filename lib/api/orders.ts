import { apiRequest } from "@/lib/api/client"

export interface CreateOrderInput {
  listingId: string
  shippingAddress: string
}

export interface CreatedOrder {
  id: string
  listingId: string
  sellerId: string
  amount: number
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded"
  paymentStatus: "unpaid" | "paid" | "failed" | "refunded"
  shippingAddress: string
  createdAt: string | null
  updatedAt: string | null
}

export interface CreateOrderResult {
  order: CreatedOrder
  checkoutUrl: string
}

export const ordersApi = {
  async createOrder(input: CreateOrderInput): Promise<CreateOrderResult> {
    const result = await apiRequest<CreateOrderResult>("/orders", {
      method: "POST",
      body: JSON.stringify(input),
    })
    return result.data
  },
}
