import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export async function CmsPage({ slug }: { slug: string }) {
  const page = await prisma.page.findUnique({ where: { slug } });
  if (!page || page.status !== "published") notFound();

  return (
    <div className="container-page py-10">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-arabic text-2xl font-bold text-charcoal-900 md:text-3xl">{page.titleAr}</h1>
        <div className="mt-6 whitespace-pre-line text-sm leading-relaxed text-charcoal-700">{page.contentAr}</div>
      </div>
    </div>
  );
}

export async function cmsPageMetadata(slug: string) {
  const page = await prisma.page.findUnique({ where: { slug } });
  return { title: page?.titleAr ?? slug };
}
