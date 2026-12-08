import type { Metadata } from "next";
import { CmsPage, cmsPageMetadata } from "@/components/layout/cms-page";

export async function generateMetadata(): Promise<Metadata> {
  return cmsPageMetadata("about");
}

export default function AboutPage() {
  return <CmsPage slug="about" />;
}
