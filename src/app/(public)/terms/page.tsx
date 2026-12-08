import type { Metadata } from "next";
import { CmsPage, cmsPageMetadata } from "@/components/layout/cms-page";

export async function generateMetadata(): Promise<Metadata> {
  return cmsPageMetadata("terms");
}

export default function TermsPage() {
  return <CmsPage slug="terms" />;
}
