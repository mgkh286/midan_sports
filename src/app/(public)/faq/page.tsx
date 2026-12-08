import type { Metadata } from "next";
import { CmsPage, cmsPageMetadata } from "@/components/layout/cms-page";

export async function generateMetadata(): Promise<Metadata> {
  return cmsPageMetadata("faq");
}

export default function FaqPage() {
  return <CmsPage slug="faq" />;
}
