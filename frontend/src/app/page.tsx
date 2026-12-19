import { EnterpriseSection } from "@/presentation/components/landing/EnterpriseSection";
import { FeaturesSection } from "@/presentation/components/landing/FeaturesSection";
import { HeroSection } from "@/presentation/components/landing/HeroSection";
import { LandingNavbar } from "@/presentation/components/landing/LandingNavbar";
import { PricingSection } from "@/presentation/components/landing/PricingSection";
import { ProductGuideSection } from "@/presentation/components/landing/ProductGuideSection";
import { TemplatesSection } from "@/presentation/components/landing/TemplatesSection";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <LandingNavbar />
      <main>
        <HeroSection />
        <FeaturesSection />
        <ProductGuideSection />
        <TemplatesSection />
        <PricingSection />
        <EnterpriseSection />
      </main>
    </div>
  );
}
