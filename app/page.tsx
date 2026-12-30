import { HeroSection } from "@/components/landing/hero-section";
import { WorkflowOverview } from "@/components/landing/workflow-overview";
import { EligibilityChecker } from "@/components/landing/eligibility-checker";
import { FeaturedENPs } from "@/components/landing/featured-enps";
import { TrustStrip } from "@/components/landing/trust-strip";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <HeroSection />
      <WorkflowOverview />
      <EligibilityChecker />
      <FeaturedENPs />
      <TrustStrip />
    </div>
  );
}
