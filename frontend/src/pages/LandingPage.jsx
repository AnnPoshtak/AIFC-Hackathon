import { HeroSection } from '../components/Landing/HeroSection';
import { HowItWorksSection } from '../components/Landing/HowItWorksSection';
import { FeaturesSection } from '../components/Landing/FeaturesSection';
import { BottomCtaSection } from '../components/Landing/BottomCtaSection';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground antialiased selection:bg-primary selection:text-white">
      <HeroSection />
      <HowItWorksSection />
      <FeaturesSection />
      <BottomCtaSection />
    </div>
  );
}

export default LandingPage;