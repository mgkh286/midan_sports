import { z } from "zod";

export const activityFormSchema = z.object({
  titleAr: z.string().trim().min(3, "العنوان بالعربية مطلوب"),
  titleEn: z.string().trim().min(3, "العنوان بالإنجليزية مطلوب"),
  slug: z
    .string()
    .trim()
    .min(3)
    .regex(/^[a-z0-9-]+$/, "الرابط يجب أن يحتوي أحرف إنجليزية صغيرة وأرقام وشرطات فقط"),
  shortDescAr: z.string().trim().min(10, "الوصف المختصر مطلوب"),
  shortDescEn: z.string().trim().min(10, "الوصف المختصر مطلوب"),
  fullDescAr: z.string().trim().min(20, "الوصف الكامل مطلوب"),
  fullDescEn: z.string().trim().min(20, "الوصف الكامل مطلوب"),
  sportId: z.string().min(1, "اختر الرياضة"),
  trainerId: z.string().optional(),
  branchId: z.string().optional(),
  ageMin: z.coerce.number().int().min(0).optional(),
  ageMax: z.coerce.number().int().min(0).optional(),
  skillLevel: z.enum(["beginner", "intermediate", "advanced", "all_levels"]),
  genderRequirement: z.enum(["any", "male_only", "female_only"]),
  isFree: z.literal("on").optional(),
  priceAmount: z.coerce.number().min(0),
  capacityDefault: z.coerce.number().int().min(1),
  requiresHealthInfo: z.literal("on").optional(),
});

export const sessionFormSchema = z.object({
  activityId: z.string(),
  startAt: z.string().min(1, "التاريخ والوقت مطلوب"),
  durationMinutes: z.coerce.number().int().min(15).max(300),
  capacity: z.coerce.number().int().min(1),
  trainerId: z.string().optional(),
  venueId: z.string().optional(),
});
