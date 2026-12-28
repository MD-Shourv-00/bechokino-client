import { apiRequest } from "@/lib/api/client"

export interface CategoryDto {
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

export const categoriesApi = {
  async getCategories(): Promise<CategoryDto[]> {
    const result = await apiRequest<CategoryDto[]>("/categories")
    return result.data
  },
}
