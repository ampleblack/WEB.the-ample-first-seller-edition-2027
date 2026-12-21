import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { ShowInterestSection } from "@/components/sections/ShowInterestSection";
import { WhatIsAmpleSection } from "@/components/sections/WhatIsAmpleSection";
import { WhyInvitedSection } from "@/components/sections/WhyInvitedSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { PrivilegeSection } from "@/components/sections/PrivilegeSection";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";
import { CategoriesSection } from "@/components/sections/CategoriesSection";
import { InvitationSection } from "@/components/sections/InvitationSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { FoundersCompanySection } from "@/components/sections/FoundersCompanySection";
import { Footer } from "@/components/Footer";
import { InviteModalProvider } from "@/components/InviteModalContext";
import { CompanyInfoWidget } from "@/components/CompanyInfoWidget";
import { ChristmasEffect } from "@/components/ChristmasEffect";

export default function Home() {
  return (
    <InviteModalProvider>
      <div className="flex min-h-screen w-full flex-col bg-white text-black">
        <ChristmasEffect />
        <Navbar />
        <main className="flex flex-1 flex-col">
          <Hero />
          <ShowInterestSection />
          <WhatIsAmpleSection />
          <WhyInvitedSection />
          <AboutSection />
          <PrivilegeSection />
          <HowItWorksSection />
          <CategoriesSection />
          <InvitationSection />
          <FaqSection />
          <FoundersCompanySection />
        </main>
        <Footer />
        <CompanyInfoWidget />
      </div>
    </InviteModalProvider>
  );
}
