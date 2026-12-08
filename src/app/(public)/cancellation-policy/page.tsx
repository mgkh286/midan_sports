import type { Metadata } from "next";
import { CmsPage, cmsPageMetadata } from "@/components/layout/cms-page";

export async function generateMetadata(): Promise<Metadata> {
  return cmsPageMetadata("cancellation-policy");
}

export default function CancellationPolicyPage() {
  return <CmsPage slug="cancellation-policy" />;
}
