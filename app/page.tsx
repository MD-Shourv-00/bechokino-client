import Navbar from "@/components/layout/Navbar"
import Footer from "@/components/layout/Footer"
import AiShoppingAssistant from "@/components/ai/AiShoppingAssistant"
import HeroSection from "@/components/home/HeroSection"
import CategorySection from "@/components/home/CategorySection"
import FeaturedListings from "@/components/home/FeaturedListings"
import RecentListings from "@/components/home/RecentListings"
import HowItWorks from "@/components/home/HowItWorks"
import WhyChooseUs from "@/components/home/WhyChooseUs"
import BecomeSeller from "@/components/home/BecomeSeller"
import { getFeaturedListings, getHomeCategories, getRecentListings } from "@/lib/data/home"

// Marketplace data is live and the Express API is not available at build time.
export const dynamic = "force-dynamic"

export default async function HomePage() {
  const categories = await getHomeCategories()
  const [featuredListings, recentListings] = await Promise.all([
    getFeaturedListings(categories),
    getRecentListings(categories),
  ])

  const previewListing = featuredListings[0] ?? recentListings[0]

  return (
    <>
      <Navbar categories={categories} />

      <main id="main-content">
        <HeroSection categories={categories} previewListing={previewListing} />
        <CategorySection categories={categories} />
        <FeaturedListings listings={featuredListings} />
        <RecentListings listings={recentListings} />
        <HowItWorks />
        <WhyChooseUs />
        <BecomeSeller />
      </main>

      <Footer />
      <AiShoppingAssistant />
    </>
  )
}
