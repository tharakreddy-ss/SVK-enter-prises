export type FinancePeriodKind = "day" | "week" | "month" | "year";

export type FinancePeriodSelection = {
  kind: FinancePeriodKind;
  /** day: YYYY-MM-DD, week: YYYY-Www, month: YYYY-MM, year: YYYY */
  value: string;
};

export type DateRange = {
  start: Date;
  end: Date;
  label: string;
};

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function toDateInputValue(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function toMonthInputValue(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

export function toWeekInputValue(d = new Date()) {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(
    ((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7,
  );
  return `${date.getUTCFullYear()}-W${pad(weekNo)}`;
}

export function defaultPeriodValue(kind: FinancePeriodKind, from = new Date()) {
  switch (kind) {
    case "day":
      return toDateInputValue(from);
    case "week":
      return toWeekInputValue(from);
    case "month":
      return toMonthInputValue(from);
    case "year":
      return String(from.getFullYear());
  }
}

/** Inclusive calendar-day count between start and end (local). */
export function inclusiveDays(start: Date, end: Date) {
  const s = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const e = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  return Math.max(1, Math.round((e.getTime() - s.getTime()) / 86400000) + 1);
}

export function isDateInRange(iso: string, start: Date, end: Date) {
  if (!iso) return false;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return false;
  return d >= start && d <= end;
}

function endOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

function startOfDayLocal(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
}

/** Parse HTML week value like 2026-W32 → Monday–Sunday local range */
export function rangeFromWeekValue(weekValue: string): DateRange {
  const match = /^(\d{4})-W(\d{2})$/.exec(weekValue);
  if (!match) {
    const today = new Date();
    return rangeFromWeekValue(toWeekInputValue(today));
  }
  const year = Number(match[1]);
  const week = Number(match[2]);
  // ISO week: Thursday determines the year; Monday is start
  const jan4 = new Date(year, 0, 4);
  const day = jan4.getDay() || 7;
  const monday = new Date(jan4);
  monday.setDate(jan4.getDate() - day + 1 + (week - 1) * 7);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return {
    start: startOfDayLocal(monday),
    end: endOfDay(sunday),
    label: `Week ${week}, ${year} (${monday.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
    })} – ${sunday.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })})`,
  };
}

export function resolvePeriodRange(selection: FinancePeriodSelection): DateRange {
  const { kind, value } = selection;

  if (kind === "day") {
    const [y, m, d] = value.split("-").map(Number);
    const start = new Date(y, m - 1, d, 0, 0, 0, 0);
    return {
      start,
      end: endOfDay(start),
      label: start.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };
  }

  if (kind === "week") {
    return rangeFromWeekValue(value);
  }

  if (kind === "month") {
    const [y, m] = value.split("-").map(Number);
    const start = new Date(y, m - 1, 1, 0, 0, 0, 0);
    const end = endOfDay(new Date(y, m, 0));
    return {
      start,
      end,
      label: start.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      }),
    };
  }

  const year = Number(value) || new Date().getFullYear();
  return {
    start: new Date(year, 0, 1, 0, 0, 0, 0),
    end: endOfDay(new Date(year, 11, 31)),
    label: `Year ${year}`,
  };
}
