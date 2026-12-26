import { z } from "zod";
import { NICKNAME_MAX, QUESTION_MAX, QUESTION_MIN } from "@/lib/limits";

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
