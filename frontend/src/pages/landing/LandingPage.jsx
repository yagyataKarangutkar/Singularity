import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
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
  const { hash } = useLocation();
  useLenisGsap(rootRef, heroScrollRef);

  useEffect(() => {
    if (!hash) return undefined;
    const id = hash.replace(/^#/, '');
    const timer = setTimeout(() => {
      const target = document.getElementById(id);
      if (!target) return;
      if (window.__ghLenis) {
        window.__ghLenis.scrollTo(target, { offset: -72 });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }, 80);
    return () => clearTimeout(timer);
  }, [hash]);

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
