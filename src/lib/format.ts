// The event is in Ahmedabad, so show times in IST whatever the server's time zone is.
const time = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Kolkata",
});

export function formatTime(date: Date): string {
  return time.format(date);
}
