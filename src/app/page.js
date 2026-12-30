import JsonLd from "@/components/seo/JsonLd";
import PortfolioShell from "@/components/layout/PortfolioShell";
import Navbar from "@/components/layout/Navbar";
import FooterSection from "@/components/layout/FooterSection";
import HeroSection from "@/components/sections/HeroSection";
import PreviewsMarquee from "@/components/sections/PreviewsMarquee";
import AboutSection from "@/components/sections/AboutSection";
import ServicesSection from "@/components/sections/ServicesSection";
import JourneySection from "@/components/sections/JourneySection";
import TechStackSection from "@/components/sections/TechStackSection";
import ProjectsSection from "@/components/sections/ProjectsSection";
import AskSection from "@/components/sections/AskSection";
import GitHubSection from "@/components/sections/GitHubSection";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import ContactSection from "@/components/sections/ContactSection";

import { siteData } from "@/data/site";
import { servicesData } from "@/data/services";
import { journeyData } from "@/data/journey";
import { stackData } from "@/data/stack";
import { previewTiles, projectsData } from "@/data/projects";
import { chatData } from "@/data/chat";
import { githubData } from "@/data/github";
import { testimonialsData } from "@/data/testimonials";
import { buildPortfolioSchema } from "@/lib/seo";

export default function HomePage() {
  const schema = buildPortfolioSchema();

  return (
    <>
      <JsonLd schema={schema} />
      <PortfolioShell levels={githubData.levels}>
        <Navbar links={siteData.navLinks} />

        <main>
          <HeroSection {...siteData.hero} />
          <PreviewsMarquee items={previewTiles} />
          <AboutSection {...siteData.about} />
          <ServicesSection {...servicesData} />
          <JourneySection {...journeyData} />
          <TechStackSection {...stackData} />
          <ProjectsSection {...projectsData} />
          <AskSection {...chatData} />
          <GitHubSection {...githubData} />
          <TestimonialsSection {...testimonialsData} />
          <ContactSection
            contact={siteData.contact}
            services={servicesData.items}
          />
        </main>

        <FooterSection footer={siteData.footer} navLinks={siteData.navLinks} />
      </PortfolioShell>
    </>
  );
}
