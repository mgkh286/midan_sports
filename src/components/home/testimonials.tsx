import type { Prisma } from "@prisma/client";

type ReviewWithUser = Prisma.ReviewGetPayload<{ include: { user: { select: { firstName: true; lastName: true } } } }>;

export function Testimonials({ reviews }: { reviews: ReviewWithUser[] }) {
  if (reviews.length === 0) return null;

  return (
    <section className="bg-navy-900 py-14 text-white">
      <div className="container-page">
        <div className="mb-10 text-center">
          <p className="mb-1 text-xs font-bold uppercase tracking-wide text-lime-400">آراء حقيقية</p>
          <h2 className="font-arabic text-2xl font-bold md:text-3xl">تقييمات المستخدمين</h2>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {reviews.map((review) => (
            <div key={review.id} className="rounded-xl border border-white/10 bg-white/5 p-6">
              <div className="mb-3 flex gap-0.5 text-lime-400" aria-label={`${review.rating} من 5`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i}>{i < review.rating ? "★" : "☆"}</span>
                ))}
              </div>
              <p className="font-arabic text-sm leading-relaxed text-white/85">{review.comment}</p>
              <p className="mt-4 text-xs font-semibold text-white/50">
                {review.user.firstName} {review.user.lastName}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
