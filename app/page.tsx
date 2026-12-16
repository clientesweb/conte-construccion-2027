import { AboutSection } from '@/components/about-section'
import { ContactSection } from '@/components/contact-section'
import { DeliverySection } from '@/components/delivery-section'
import { Hero } from '@/components/hero'
import { IncludedSection } from '@/components/included-section'
import { MobileCta } from '@/components/mobile-cta'
import { ModelsSection } from '@/components/models-section'
import { ReviewsSection } from '@/components/reviews-section'
import { ScrollMotion } from '@/components/scroll-motion'
import { SelectionProvider } from '@/components/selection-provider'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { SystemSection } from '@/components/system-section'

export default function Page() {
  return (
    <SelectionProvider restoreModel>
      <SiteHeader />
      <main>
        <Hero />
        <div className="relative z-10 bg-background">
          <ModelsSection />
          <IncludedSection />
          <SystemSection compact />
          <DeliverySection />
          <AboutSection />
          <ReviewsSection />
          <ContactSection />
        </div>
      </main>
      <div className="relative z-10">
        <SiteFooter />
      </div>
      <MobileCta />
      <ScrollMotion />
    </SelectionProvider>
  )
}
