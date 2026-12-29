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
  status:
    | "pending"
    | "confirmed"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled"
  paymentStatus: "unpaid" | "paid" | "failed"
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
