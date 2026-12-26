import { describe, expect, it } from "vitest";
import { questionSchema, surveySchema } from "@/lib/validation";

describe("questionSchema", () => {
  it("trims the text and the nickname", () => {
    const result = questionSchema.parse({ text: "  How do I test AI code?  ", nickname: "  Mia " });
    expect(result).toEqual({ text: "How do I test AI code?", nickname: "Mia" });
  });

  it("rejects a question that is too short or too long", () => {
    expect(questionSchema.safeParse({ text: "hi", nickname: "Mia" }).success).toBe(false);
    expect(questionSchema.safeParse({ text: "x".repeat(201), nickname: "Mia" }).success).toBe(false);
    expect(questionSchema.safeParse({ text: "x".repeat(200), nickname: "Mia" }).success).toBe(true);
  });

  it("needs a nickname of up to 20 characters", () => {
    expect(questionSchema.safeParse({ text: "A real question", nickname: "   " }).success).toBe(false);
    expect(questionSchema.safeParse({ text: "A real question", nickname: "n".repeat(21) }).success).toBe(false);
    expect(questionSchema.safeParse({ text: "A real question", nickname: "n".repeat(20) }).success).toBe(true);
  });
});

const survey = {
  role: "STUDENT",
  organisation: "",
  work: "",
  name: "",
  emailOptIn: false,
  email: "",
  tools: ["claude-code"],
};

describe("surveySchema", () => {
  it("accepts a minimal answer: a role and no personal details", () => {
    expect(surveySchema.safeParse(survey).success).toBe(true);
  });

  it("needs a role from the list", () => {
    const result = surveySchema.safeParse({ ...survey, role: "ALIEN" });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues[0].path).toEqual(["role"]);
  });

  it("needs a valid email only when the opt-in is ticked", () => {
    expect(surveySchema.safeParse({ ...survey, emailOptIn: true, email: "" }).success).toBe(false);
    expect(surveySchema.safeParse({ ...survey, emailOptIn: true, email: "nope" }).success).toBe(false);
    expect(surveySchema.safeParse({ ...survey, emailOptIn: true, email: "a@b.in" }).success).toBe(true);
    // Not opted in: whatever is in the email box is ignored later, so it is not an error.
    expect(surveySchema.safeParse({ ...survey, emailOptIn: false, email: "nope" }).success).toBe(true);
  });

  it("limits the length of free text", () => {
    expect(surveySchema.safeParse({ ...survey, name: "n".repeat(61) }).success).toBe(false);
    expect(surveySchema.safeParse({ ...survey, organisation: "o".repeat(81) }).success).toBe(false);
  });
});
