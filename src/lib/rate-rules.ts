// The rules for rate limiting, with no database and no framework, so they are easy to test.
export type Limit = { name: string; max: number; windowSeconds: number };

// "Per device" limits stop one person from flooding. The "all" limits protect the database
// when someone clears their cookies to look like a new device. We do not limit by IP address:
// at a venue, a whole room can share one address.
export const LIMITS = {
  question: { name: "question", max: 3, windowSeconds: 60 },
  questionAll: { name: "question-all", max: 120, windowSeconds: 60 },
  vote: { name: "vote", max: 30, windowSeconds: 60 },
  survey: { name: "survey", max: 5, windowSeconds: 60 },
  surveyAll: { name: "survey-all", max: 300, windowSeconds: 60 },
  login: { name: "login", max: 5, windowSeconds: 300 },
  loginAll: { name: "login-all", max: 20, windowSeconds: 300 },
} as const satisfies Record<string, Limit>;

export function isAllowed(recentCount: number, max: number): boolean {
  return recentCount < max;
}
