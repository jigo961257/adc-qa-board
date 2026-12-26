import { isAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";

// A spreadsheet can run a cell that starts with = + - or @ as a formula. Defuse those.
function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

/** The host's contact list. Host only. The email column is filled only for people who opted in. */
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  if (!(await isAdmin())) {
    return new Response("Log in as the host first.", { status: 401, headers });
  }

  const rows = await db.surveyResponse.findMany({ orderBy: { createdAt: "asc" } });
  const head = ["submitted_at", "role", "organisation", "work", "name", "email_opt_in", "email", "tools"];
  const lines = rows.map((row) =>
    [
      row.createdAt.toISOString(),
      row.role,
      row.organisation ?? "",
      row.work ?? "",
      row.name ?? "",
      row.emailOptIn ? "yes" : "no",
      row.emailOptIn ? (row.email ?? "") : "",
      row.tools.join(" "),
    ]
      .map(csvCell)
      .join(","),
  );

  return new Response([head.join(","), ...lines].join("\r\n") + "\r\n", {
    headers: {
      ...headers,
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="survey.csv"',
    },
  });
}
