import { formatDate, todayDateString, daysAgo, relativeDate } from "@/shared/utils/dates";
import { formatDuration } from "@/shared/utils/dates";

describe("Date Utilities", () => {
  test("todayDateString returns valid ISO date", () => {
    const d = todayDateString();
    expect(d).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test("formatDate works with Date and string", () => {
    expect(formatDate(new Date("2024-01-15"))).toBe("2024-01-15");
    expect(formatDate("2024-01-15")).toBe("2024-01-15");
  });

  test("daysAgo returns valid past date", () => {
    const d = daysAgo(7);
    const today = new Date(todayDateString());
    const past = new Date(d);
    const diff = (today.getTime() - past.getTime()) / 86400000;
    expect(Math.round(diff)).toBe(7);
  });

  test("relativeDate shows today/yesterday", () => {
    expect(relativeDate(todayDateString())).toBe("Today");
    expect(relativeDate(daysAgo(1))).toBe("Yesterday");
  });

  test("formatDuration", () => {
    expect(formatDuration(90)).toMatch(/1h/);
    expect(formatDuration(30)).toMatch(/30m/);
  });
});
