import { siteData } from "@/data/site";
import { servicesData } from "@/data/services";
import { projectsData } from "@/data/projects";
import { stackData } from "@/data/stack";

export function buildPortfolioSchema() {
  const { siteUrl, author, seo } = siteData;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: seo.title,
        description: seo.description,
        inLanguage: "en-IN",
        publisher: { "@id": `${siteUrl}/#person` },
      },
      {
        "@type": "ProfilePage",
        "@id": `${siteUrl}/#profile`,
        url: siteUrl,
        name: seo.title,
        isPartOf: { "@id": `${siteUrl}/#website` },
        mainEntity: { "@id": `${siteUrl}/#person` },
      },
      {
        "@type": "Person",
        "@id": `${siteUrl}/#person`,
        name: author.name,
        alternateName: author.shortName,
        jobTitle: author.role,
        description: siteData.about.bio,
        url: siteUrl,
        email: `mailto:${author.email}`,
        telephone: author.phone,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Lucknow",
          addressRegion: "Uttar Pradesh",
          addressCountry: "IN",
        },
        worksFor: {
          "@type": "Organization",
          name: author.currentCompany,
        },
        alumniOf: [
          {
            "@type": "CollegeOrUniversity",
            name: "University of Lucknow",
          },
          {
            "@type": "CollegeOrUniversity",
            name: "Shri Ramswaroop Memorial University",
          },
        ],
        knowsAbout: stackData.cards.map((card) => card.title),
        sameAs: [author.githubUrl, author.linkedinUrl].filter(Boolean),
      },
      {
        "@type": "ItemList",
        "@id": `${siteUrl}/#projects`,
        name: "Featured Software Projects",
        itemListElement: projectsData.items.map((project, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "CreativeWork",
            name: project.title,
            description: `${project.kind} — ${project.stack}`,
            url: project.href,
            creator: { "@id": `${siteUrl}/#person` },
          },
        })),
      },
      {
        "@type": "OfferCatalog",
        "@id": `${siteUrl}/#services`,
        name: "Frontend & Full-Stack Web Development Services",
        itemListElement: servicesData.items.map((service) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: service.title,
            description: service.description,
            provider: { "@id": `${siteUrl}/#person` },
          },
        })),
      },
    ],
  };
}
