import { CategoryGroup } from "@prisma/client";
import { z } from "zod";

const serviceExpertiseSchema = z.record(z.nativeEnum(CategoryGroup), z.array(z.string()).optional());

export const registerSchema = z.object({
  email: z.string().email(),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9]{10,14}$/, "Geçerli bir telefon numarası girin"),
  password: z.string().min(8, "Parola en az 8 karakter olmalıdır"),
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  province: z.string().min(2),
  city: z.string().min(2),
  district: z.string().min(2).optional(),
  neighborhood: z.string().min(2).optional(),
  addressLine: z.string().min(5),
  postalCode: z.string().min(3).max(10).optional(),
  serviceAreas: z
    .array(z.nativeEnum(CategoryGroup))
    .nonempty("En az bir hizmet alanı seçmelisiniz"),
  serviceExpertise: serviceExpertiseSchema.optional(),
  isEmployer: z.boolean().optional(),
  // preferredLanguage: z.string().optional(), // Kolon veritabanında yok, şimdilik kaldırıldı
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const updateServiceExpertiseSchema = z.object({
  serviceAreas: z.array(z.nativeEnum(CategoryGroup)).default([]),
  serviceExpertise: serviceExpertiseSchema.optional().default(() => ({} as Record<CategoryGroup, string[] | undefined>)),
});

export type UpdateServiceExpertiseInput = z.infer<typeof updateServiceExpertiseSchema>;

export const loginSchema = z
  .object({
    identifier: z.string().min(1).optional(), // email veya kullanıcı adı
    email: z.string().email().optional(),
    password: z.string().min(6),
  })
  .refine((data) => Boolean(data.identifier || data.email), {
    message: "identifier veya email zorunludur",
    path: ["identifier"],
  });

export type LoginInput = z.infer<typeof loginSchema>;

