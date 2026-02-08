import { HeroSection } from '@/components/landing/HeroSection';
import { WhyVitalBridgeSection } from '@/components/landing/WhyVitalBridgeSection';
import { HowItWorksSection } from '@/components/landing/HowItWorksSection';
import { SocialProofSection } from '@/components/landing/SocialProofSection';
import { FooterSection } from '@/components/landing/FooterSection';

export default function Index() {
  return (
    <div className="min-h-screen">
      <HeroSection />
      <WhyVitalBridgeSection />
      <HowItWorksSection />
      <SocialProofSection />
      <FooterSection />
    </div>
  );
}
