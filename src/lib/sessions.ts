/**
 * MAA Insight Room session dates.
 *
 * Sessions are the first Friday of every month at 19:00 in Lagos. Lagos (WAT)
 * is UTC+1 year-round with no daylight saving, so the offset is a constant —
 * this is the one timezone simplification that is actually safe to make, and it
 * avoids pulling in a date library for a single rule.
 *
 * Dates are computed rather than listed so the page never goes stale. The page
 * revalidates hourly, so "next session" is always current without a rebuild.
 */
const LAGOS_UTC_OFFSET_HOURS = 1;
const SESSION_HOUR_LOCAL = 19;
const FRIDAY = 5;

/**
 * Months whose session moves off the first Friday, as "YYYY-MM" → day of the
 * month. Same 19:00 Lagos start. December 2026 is the in-person event in Lagos.
 */
const RESCHEDULED: Record<string, number> = {
  "2026-12": 18,
};

/** The first Friday of a given month, at 19:00 Lagos, as a UTC instant. */
function firstFriday(year: number, monthIndex: number): Date {
  const d = new Date(
    Date.UTC(year, monthIndex, 1, SESSION_HOUR_LOCAL - LAGOS_UTC_OFFSET_HOURS, 0, 0),
  );
  // getUTCDay() at 18:00 UTC still falls on the same calendar day in Lagos.
  const shift = (FRIDAY - d.getUTCDay() + 7) % 7;
  d.setUTCDate(1 + shift);
  return d;
}

/** A month's session: its rescheduled date if it has one, else the first Friday. */
function sessionIn(year: number, monthIndex: number): Date {
  const day = RESCHEDULED[`${year}-${String(monthIndex + 1).padStart(2, "0")}`];
  if (!day) return firstFriday(year, monthIndex);
  return new Date(
    Date.UTC(year, monthIndex, day, SESSION_HOUR_LOCAL - LAGOS_UTC_OFFSET_HOURS, 0, 0),
  );
}

/** The next `count` sessions that have not yet started. */
export function upcomingSessions(count = 4, now: Date = new Date()): Date[] {
  const sessions: Date[] = [];
  let year = now.getUTCFullYear();
  let month = now.getUTCMonth();

  // Look ahead a bounded number of months so a bad clock cannot spin forever.
  for (let i = 0; i < count + 2 && sessions.length < count; i += 1) {
    const candidate = sessionIn(year, month);
    if (candidate.getTime() > now.getTime()) sessions.push(candidate);
    month += 1;
    if (month > 11) {
      month = 0;
      year += 1;
    }
  }

  return sessions;
}

/** How long before the start the livestream opens. */
export const LIVE_LEAD_MS = 60 * 60 * 1000;
/** How long after the start a session is still treated as running. */
export const LIVE_RUN_MS = 2 * 60 * 60 * 1000;

/**
 * The session that has not yet finished — the one running now, or else the
 * next one. `upcomingSessions` drops a session the moment it starts, so this is
 * what the livestream page counts down to and stays on while it runs.
 */
export function currentSession(now: Date = new Date()): Date {
  return upcomingSessions(1, new Date(now.getTime() - LIVE_RUN_MS))[0];
}

export type LiveState = "waiting" | "open" | "live";

/**
 * "waiting" until an hour before the start, "open" for that hour (the player is
 * up, counting down), "live" for two hours from the start.
 */
export function liveState(session: Date, now: Date = new Date()): LiveState {
  const t = now.getTime();
  const start = session.getTime();
  if (t >= start) return "live";
  if (t >= start - LIVE_LEAD_MS) return "open";
  return "waiting";
}

/** The session currently live (from its start until two hours after), or null. */
export function liveSession(now: Date = new Date()): Date | null {
  const session = currentSession(now);
  return liveState(session, now) === "live" ? session : null;
}

const LONG = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Lagos",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const SHORT = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Lagos",
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** "Friday 2 October 2026" */
export const formatSessionLong = (d: Date) => LONG.format(d);

/** "2 Oct 2026" */
export const formatSessionShort = (d: Date) => SHORT.format(d);

/** ISO instant, for <time datetime> and schema.org. */
export const sessionIso = (d: Date) => d.toISOString();
