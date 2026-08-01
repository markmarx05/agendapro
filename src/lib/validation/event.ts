import { z } from "zod";

const isValidDate = (value: string) => !Number.isNaN(new Date(value).getTime());
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Lê a string "a@x.com, b@y.com" do formulário e devolve uma lista limpa de e-mails.
export function parseParticipantEmails(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);
}

export const REMINDER_OPTIONS = [
  { minutes: 5, label: "5 min antes" },
  { minutes: 10, label: "10 min antes" },
  { minutes: 30, label: "30 min antes" },
  { minutes: 60, label: "1 hora antes" },
  { minutes: 1440, label: "1 dia antes" },
] as const;

export const REMINDER_MINUTES = REMINDER_OPTIONS.map((o) => o.minutes);

export const eventSchema = z
  .object({
    title: z.string().min(1, "Título é obrigatório").max(200, "Título muito longo"),
    description: z.string().max(2000).optional().or(z.literal("")),
    location: z.string().max(200).optional().or(z.literal("")),
    start: z.string().refine(isValidDate, "Data/hora de início inválida"),
    end: z.string().refine(isValidDate, "Data/hora de término inválida"),
    categoryId: z.string().min(1, "Selecione uma categoria"),
    priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
    status: z.enum(["CONFIRMED", "IN_PROGRESS", "CANCELLED"]).default("CONFIRMED"),
    color: z.string().optional().or(z.literal("")),
    participants: z.string().optional().or(z.literal("")),
    reminders: z.array(z.number()).optional().default([]),
  })
  .refine((data) => new Date(data.end) > new Date(data.start), {
    message: "O término deve ser depois do início",
    path: ["end"],
  })
  .refine((data) => parseParticipantEmails(data.participants).every((e) => EMAIL_REGEX.test(e)), {
    message: "Um ou mais e-mails de participantes são inválidos",
    path: ["participants"],
  });

export type EventInput = z.infer<typeof eventSchema>;
