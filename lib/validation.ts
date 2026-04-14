import { PaymentMethod, SiteType } from "@prisma/client";
import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  city: z.string().min(2)
});

export const orderSchema = z.object({
  companyName: z.string().min(2).optional().or(z.literal("")),
  activity: z.string().min(2).optional().or(z.literal("")),
  city: z.string().min(2).optional().or(z.literal("")),
  legalForm: z.string().min(2).optional().or(z.literal("")),
  partnerCount: z.coerce.number().int().min(1).optional(),
  capital: z.string().min(1).optional().or(z.literal("")),
  websiteType: z.nativeEnum(SiteType).optional(),
  websiteNeeds: z.array(z.string()).default([]),
  logoNeed: z.string().min(2).optional().or(z.literal("")),
  paymentMethod: z.nativeEnum(PaymentMethod).optional(),
  isDraft: z.boolean().default(true)
});

export const finalOrderSchema = orderSchema.superRefine((value, ctx) => {
  const requiredFields = [
    ["companyName", value.companyName],
    ["activity", value.activity],
    ["city", value.city],
    ["legalForm", value.legalForm],
    ["capital", value.capital],
    ["logoNeed", value.logoNeed]
  ] as const;

  for (const [field, fieldValue] of requiredFields) {
    if (!fieldValue) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [field],
        message: "Champ requis"
      });
    }
  }

  if (!value.partnerCount) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["partnerCount"],
      message: "Champ requis"
    });
  }

  if (!value.websiteType) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["websiteType"],
      message: "Champ requis"
    });
  }

  if (!value.websiteNeeds.length) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["websiteNeeds"],
      message: "Selectionnez au moins une fonctionnalite"
    });
  }
});
