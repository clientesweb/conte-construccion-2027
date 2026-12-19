import { AboutSection } from '@/components/about-section'
import { ContactSection } from '@/components/contact-section'
import { ConstructionMethodBanner } from '@/components/construction-method-banner'
import { FaqSection } from '@/components/faq-section'
import { Band, Ribbon } from '@/components/flow'
import { Hero } from '@/components/hero'
import { HowItWorks } from '@/components/how-it-works'
import { IncludedSection } from '@/components/included-section'
import { ModelPromoBanner } from '@/components/model-promo-banner'
import { ModenaVideoBanner } from '@/components/modena-video-banner'
import { MobileCta } from '@/components/mobile-cta'
import { ModelsSection } from '@/components/models-section'
import { ReviewsSection } from '@/components/reviews-section'
import { ScrollMotion } from '@/components/scroll-motion'
import { SelectionProvider } from '@/components/selection-provider'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { HOME_CONTENT } from '@/lib/models'

export default function Page() {
  return (
    <SelectionProvider restoreModel>
      <SiteHeader />
      <main>
        <Hero />
        <div className="relative z-10">
          <Band tone="paper" curve="wave">
            <ModelsSection />
          </Band>

          <ModelPromoBanner />

          <Band tone="cream" curve="arc" className="mt-10 md:mt-0">
            <IncludedSection />
          </Band>

          <ConstructionMethodBanner />

          <Ribbon items={[...HOME_CONTENT.ribbonItems]} />

          <Band tone="cream" curve="arc">
            <HowItWorks />
          </Band>
          <Band tone="paper" curve="wave">
            <AboutSection />
          </Band>
          <Band tone="paper" curve="wave">
            <ReviewsSection />
            <ModenaVideoBanner />
          </Band>
          <Band tone="cream" curve="arc">
            <FaqSection />
          </Band>
          <Band tone="ink" curve="wave">
            <ContactSection />
          </Band>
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
 
