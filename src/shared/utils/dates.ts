export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toISOString().split("T")[0];
}

export function todayDateString(): string {
  return formatDate(new Date());
}

export function daysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return formatDate(d);
}

export function daysBetween(a: string, b: string): number {
  const ms = new Date(a).getTime() - new Date(b).getTime();
  return Math.floor(ms / 86400000);
}

export function isToday(dateStr: string): boolean {
  return dateStr === todayDateString();
}

export function isYesterday(dateStr: string): boolean {
  return dateStr === daysAgo(1);
}

export function relativeDate(dateStr: string): string {
  if (isToday(dateStr)) return "Today";
  if (isYesterday(dateStr)) return "Yesterday";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

export function formatTime(isoString: string): string {
  return new Date(isoString).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export function getWeekStart(sunday = false): string {
  const d = new Date();
  const day = d.getDay();
  const diff = sunday ? day : (day === 0 ? 6 : day - 1);
  d.setDate(d.getDate() - diff);
  return formatDate(d);
}

export function getMonthStart(): string {
  const d = new Date();
  d.setDate(1);
  return formatDate(d);
}
