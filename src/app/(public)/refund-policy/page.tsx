import type { Metadata } from "next";
import { CmsPage, cmsPageMetadata } from "@/components/layout/cms-page";

export async function generateMetadata(): Promise<Metadata> {
  return cmsPageMetadata("refund-policy");
}

export default function RefundPolicyPage() {
  return <CmsPage slug="refund-policy" />;
}
