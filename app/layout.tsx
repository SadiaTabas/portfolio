import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/layout/Footer";
import { MotionProvider } from "@/components/ui/MotionPrimitives";

const SITE_URL = "https://tabassum-aktar-sadia.dev";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Tabassum Aktar Sadia | Full-Stack Web Developer & Software Engineer",
  description:
    "Portfolio of Tabassum Aktar Sadia, Computer Science & Engineering graduate from AIUB with production experience in Next.js, React, Laravel, NestJS, ASP.NET Core, and Software Quality Assurance.",
  keywords: [
    "Tabassum Aktar Sadia",
    "Full-Stack Web Developer",
    "Backend Developer",
    "Software Quality Assurance",
    "Next.js Developer",
    "Laravel Developer",
    "NestJS",
    "ASP.NET Core",
    "Dearly Digital Diary",
    "Dhaka Bangladesh Developer",
    "AIUB",
  ],
  authors: [{ name: "Tabassum Aktar Sadia", url: "https://github.com/SadiaTabas" }],
  creator: "Tabassum Aktar Sadia",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    title: "Tabassum Aktar Sadia | Full-Stack Web Developer & Software Engineer",
    description:
      "Modern developer portfolio presenting Dearly Digital Diary, production client platforms, engineering projects, technical skills, and software quality assurance experience.",
    siteName: "Tabassum Aktar Sadia Portfolio",
    images: [
      {
        url: "/images/sadia-portrait-new.jpg",
        width: 1200,
        height: 630,
        alt: "Tabassum Aktar Sadia - Full-Stack Web Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tabassum Aktar Sadia | Full-Stack Web Developer",
    description:
      "Computer Science & Engineering graduate from AIUB with production experience across 7+ client platforms and Dearly Digital Diary.",
    images: ["/images/sadia-portrait-new.jpg"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Tabassum Aktar Sadia",
      jobTitle: "Full-Stack Web Developer & Software Quality Assurance Engineer",
      url: SITE_URL,
      image: `${SITE_URL}/images/sadia-portrait-new.jpg`,
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "American International University-Bangladesh",
      },
      sameAs: [
        "https://github.com/SadiaTabas",
        "https://www.linkedin.com/in/tabassum-aktar-sadia20044/",
      ],
      knowsAbout: [
        "Web Development",
        "Next.js",
        "React.js",
        "Laravel",
        "Node.js",
        "NestJS",
        "ASP.NET Core",
        "PostgreSQL",
        "MySQL",
        "SQL Server",
        "Software Quality Assurance",
        "Selenium IDE",
        "OWASP ZAP",
        "Technical SEO",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Tabassum Aktar Sadia Portfolio",
      url: SITE_URL,
      description:
        "Personal developer portfolio showcasing full-stack web applications, backend APIs, client platforms, and software quality assurance work.",
      publisher: {
        "@id": `${SITE_URL}/#person`,
      },
      inLanguage: "en-US",
    },
    {
      "@type": "SoftwareApplication",
      name: "Dearly – Personal Digital Diary",
      url: "https://dearly-journal.vercel.app/",
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Web",
      description:
        "An offline-first personal digital diary application designed to help users capture memories, write daily reflections, and preserve meaningful moments in a private and personalized space.",
      author: {
        "@id": `${SITE_URL}/#person`,
      },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body className="min-h-screen bg-[#F3EEEA] text-[#171717] flex flex-col font-sans selection:bg-[#FF8500] selection:text-white overflow-x-clip">
        <MotionProvider>
          <Navbar />
          <main className="flex-grow pt-20 sm:pt-24">{children}</main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
