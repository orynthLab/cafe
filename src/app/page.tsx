import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { siteConfig } from "@/config/site";
import { HeroExperience } from "@/components/home/hero-experience";

export const metadata: Metadata = {
  title: siteConfig.name,
  description: siteConfig.description,
};

export default function HomePage() {
  return (
    <>
      <HeroExperience />
      <SiteFooter />
    </>
  );
}
