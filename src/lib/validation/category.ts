import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().min(1, "Nome é obrigatório").max(50, "Nome muito longo"),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Cor precisa ser um hex válido (#RRGGBB)"),
  icon: z.string().max(50).optional().or(z.literal("")),
});

export type CategoryInput = z.infer<typeof categorySchema>;
