import { useRef } from 'react';
import { useLenisGsap } from '../../hooks/useLenisGsap.js';
import HeroSection from '../../components/landing/HeroSection.jsx';
import HowItWorksSection from '../../components/landing/HowItWorksSection.jsx';
import NeverWaitsSection from '../../components/landing/NeverWaitsSection.jsx';
import MoreThanDistanceSection from '../../components/landing/MoreThanDistanceSection.jsx';
import ProblemSection from '../../components/landing/ProblemSection.jsx';
import ImpactSection from '../../components/landing/ImpactSection.jsx';
import ScenariosSection from '../../components/landing/ScenariosSection.jsx';
import FaqSection from '../../components/landing/FaqSection.jsx';
import FinalCtaSection from '../../components/landing/FinalCtaSection.jsx';

export default function LandingPage() {
  const rootRef = useRef(null);
  const heroScrollRef = useRef(0);
  useLenisGsap(rootRef, heroScrollRef);

  return (
    <div ref={rootRef} className="overflow-x-clip bg-[#F6F1EA] text-[#171717]">
      <HeroSection scrollProgressRef={heroScrollRef} />
      <HowItWorksSection />
      <NeverWaitsSection />
      <MoreThanDistanceSection />
      <ProblemSection />
      <ImpactSection />
      <ScenariosSection />
      <FaqSection />
      <FinalCtaSection />
    </div>
  );
}
