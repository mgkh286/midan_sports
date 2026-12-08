import { z } from "zod";

export const signUpSchema = z.object({
  firstName: z.string().trim().min(2, "الاسم الأول قصير جداً"),
  lastName: z.string().trim().min(2, "اسم العائلة قصير جداً"),
  email: z.string().trim().email("بريد إلكتروني غير صالح"),
  phone: z
    .string()
    .trim()
    .regex(/^\+974\d{7,8}$/, "رقم الهاتف يجب أن يبدأ بـ +974")
    .optional()
    .or(z.literal("")),
  password: z.string().min(8, "كلمة المرور 8 أحرف على الأقل"),
  acceptTerms: z.literal("on", { errorMap: () => ({ message: "يجب الموافقة على الشروط والأحكام" }) }),
});

export const signInSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});
