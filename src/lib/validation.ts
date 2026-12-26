import { z } from "zod";
import { NICKNAME_MAX, QUESTION_MAX, QUESTION_MIN } from "@/lib/limits";
import { ROLE_KEYS } from "@/lib/tools";

export const questionSchema = z.object({
  text: z
    .string()
    .trim()
    .min(QUESTION_MIN, `Write at least ${QUESTION_MIN} characters.`)
    .max(QUESTION_MAX, `Keep it under ${QUESTION_MAX} characters.`),
  nickname: z
    .string()
    .trim()
    .min(1, "Pick a nickname.")
    .max(NICKNAME_MAX, `Use ${NICKNAME_MAX} characters or fewer.`),
});

export type QuestionInput = z.infer<typeof questionSchema>;

export const surveySchema = z
  .object({
    role: z.enum(ROLE_KEYS, { error: "Choose the option that fits you best." }),
    organisation: z.string().trim().max(80, "Use 80 characters or fewer."),
    work: z.string().trim().max(80, "Use 80 characters or fewer."),
    name: z.string().trim().max(60, "Use 60 characters or fewer."),
    emailOptIn: z.boolean(),
    email: z.string().trim().max(120, "That email is too long."),
    tools: z.array(z.string().max(40)).max(60),
  })
  .superRefine((value, ctx) => {
    // An email is kept only with the opt-in, and it must look like an email.
    if (value.emailOptIn && !z.email().safeParse(value.email).success) {
      ctx.addIssue({
        code: "custom",
        path: ["email"],
        message: "Enter a valid email, or untick the box.",
      });
    }
  });

export type SurveyInput = z.infer<typeof surveySchema>;
