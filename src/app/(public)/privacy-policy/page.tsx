import type { Metadata } from "next";
import { CmsPage, cmsPageMetadata } from "@/components/layout/cms-page";

export async function generateMetadata(): Promise<Metadata> {
  return cmsPageMetadata("privacy-policy");
}

export default function PrivacyPolicyPage() {
  return <CmsPage slug="privacy-policy" />;
}
