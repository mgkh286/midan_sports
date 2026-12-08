import { z } from "zod";

export const participantSchema = z.object({
  fullName: z.string().trim().min(2, "الاسم الكامل مطلوب"),
  age: z.coerce.number().int().min(1).max(100).optional(),
  gender: z.enum(["male", "female"]).optional(),
  phone: z.string().trim().optional(),
  emergencyContact: z.string().trim().optional(),
  healthInfo: z.string().trim().optional(),
  experienceLevel: z.enum(["beginner", "intermediate", "advanced", "all_levels"]).optional(),
  dependentId: z.string().optional(),
});

export const createBookingSchema = z.object({
  activityId: z.string(),
  sessionId: z.string(),
  participants: z.array(participantSchema).min(1).max(4),
  acceptTerms: z.literal("on"),
});

export type ParticipantInput = z.infer<typeof participantSchema>;
