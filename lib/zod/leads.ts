import { z } from "zod";

export const leadInputSchema = z.object({
  name: z.string().trim().min(2, "Vui lòng nhập tên").max(50),
  phone: z
    .string()
    .trim()
    .regex(/^(0|\+84)\d{9,10}$/, "Số điện thoại không hợp lệ"),
  email: z.string().email().optional().or(z.literal("")),
  message: z.string().max(1000).optional(),
  vehicleId: z.string().optional().or(z.literal("")),
  source: z.enum(["contact", "test-drive"]).default("contact"),
  website: z.string().optional(), // honeypot
  agree: z.boolean().optional(),
});

export type LeadInput = z.infer<typeof leadInputSchema>;
