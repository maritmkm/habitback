/**
 * Formats a Date object as a YYYY-MM-DD string in the specified IANA timezone.
 */
export function getLocalDateString(date: Date, timezone: string): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(date));
  } catch (error) {
    // Fallback to UTC if timezone is invalid
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'UTC',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(date));
  }
}

/**
 * Calculates the day prior to the given YYYY-MM-DD date string.
 */
export function getYesterdayDateString(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() - 1);
  const yYear = date.getFullYear();
  const yMonth = String(date.getMonth() + 1).padStart(2, '0');
  const yDay = String(date.getDate()).padStart(2, '0');
  return `${yYear}-${yMonth}-${yDay}`;
}

/**
 * Converts a YYYY-MM-DD string into a Date object representing UTC midnight.
 */
export function parseLocalDateStringToUTCDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/**
 * Recalculates the current completion streak for a habit.
 * A streak is broken if neither today nor yesterday is marked completed in the user's timezone.
 */
export function calculateStreak(completedDates: Date[], timezone: string): number {
  if (!completedDates || completedDates.length === 0) {
    return 0;
  }

  // 1. Convert all completed dates to YYYY-MM-DD strings using UTC timezone
  // since they are stored as UTC midnights representing the user's local date.
  const dateStrings = completedDates.map(d => getLocalDateString(d, 'UTC'));

  // 2. Filter unique strings and sort in descending order
  const uniqueSortedDates = Array.from(new Set(dateStrings)).sort().reverse();

  if (uniqueSortedDates.length === 0) {
    return 0;
  }

  // 3. Get today's local date string in user's timezone
  const todayStr = getLocalDateString(new Date(), timezone);

  // 4. Check if today or yesterday is completed
  const hasCompletedToday = uniqueSortedDates.includes(todayStr);
  const yesterdayStr = getYesterdayDateString(todayStr);
  const hasCompletedYesterday = uniqueSortedDates.includes(yesterdayStr);

  if (!hasCompletedToday && !hasCompletedYesterday) {
    return 0;
  }

  // 5. Calculate streak backwards from the most recent completed date (today or yesterday)
  let streak = 0;
  let currentDateStr = hasCompletedToday ? todayStr : yesterdayStr;

  while (uniqueSortedDates.includes(currentDateStr)) {
    streak++;
    currentDateStr = getYesterdayDateString(currentDateStr);
  }

  return streak;
}

