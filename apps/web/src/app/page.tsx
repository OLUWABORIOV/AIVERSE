import { FaqCtaSection } from "@/components/landing/FaqCtaSection";
import { FeaturedCoursesSection } from "@/components/landing/FeaturedCoursesSection";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { LiveClassesSection } from "@/components/landing/LiveClassesSection";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { LIVE_WORKSHOPS, SAMPLE_COURSES } from "@/lib/catalog";

export default function HomePage() {
  return (
    <main className="overflow-x-hidden bg-bg">
      <HeroSection />
      <FeaturedCoursesSection courses={SAMPLE_COURSES} totalCount={SAMPLE_COURSES.length} />
      <HowItWorksSection />
      <TestimonialsSection />
      <LiveClassesSection workshops={LIVE_WORKSHOPS} />
      <FaqCtaSection />
    </main>
  );
}
