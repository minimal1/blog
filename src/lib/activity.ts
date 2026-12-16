const dayFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** 서울 기준 날짜 키, 예: "2026-12-17" */
export const seoulDay = (date: Date) => dayFormat.format(date);

function shiftDay(day: string, offset: number) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

function mondayOf(day: string) {
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay(); // 0 = 일요일
  return shiftDay(day, -((weekday + 6) % 7));
}

export function levelOf(count: number) {
  if (count === 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

export type ActivityCell = { day: string; count: number | null; level: number };

export function buildActivity(dates: Date[], now = new Date(), maxWeeks = 26) {
  const today = seoulDay(now);
  const counts = new Map<string, number>();
  for (const date of dates) {
    const day = seoulDay(date);
    if (day <= today) counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  const activeDays = [...counts.keys()].sort();

  // 오늘 기록이 아직 없으면 어제부터 센다.
  let currentStreak = 0;
  let cursor = counts.has(today) ? today : shiftDay(today, -1);
  while (counts.has(cursor)) {
    currentStreak += 1;
    cursor = shiftDay(cursor, -1);
  }

  let longestStreak = 0;
  let run = 0;
  activeDays.forEach((day, i) => {
    run = i > 0 && shiftDay(activeDays[i - 1], 1) === day ? run + 1 : 1;
    longestStreak = Math.max(longestStreak, run);
  });

  const since30 = shiftDay(today, -29);
  const activeDaysLast30 = activeDays.filter((day) => day >= since30).length;

  const earliest = shiftDay(mondayOf(today), -7 * (maxWeeks - 1));
  const firstMonday = mondayOf(activeDays[0] ?? today);
  const start = firstMonday > earliest ? firstMonday : earliest;

  const weeks: ActivityCell[][] = [];
  for (let monday = start; monday <= today; monday = shiftDay(monday, 7)) {
    weeks.push(
      Array.from({ length: 7 }, (_, i) => {
        const day = shiftDay(monday, i);
        const count = day > today ? null : (counts.get(day) ?? 0);
        return { day, count, level: count ? levelOf(count) : 0 };
      }),
    );
  }

  const lastDay = activeDays.at(-1) ?? null;
  return {
    today,
    todayCount: counts.get(today) ?? 0,
    lastDay,
    lastDayCount: lastDay ? counts.get(lastDay)! : 0,
    currentStreak,
    longestStreak,
    activeDaysLast30,
    activeDays: activeDays.length,
    weeks,
  };
}

/** "2026-12-17" → "12월 17일" */
export function dayLabel(day: string) {
  const [, month, date] = day.split("-");
  return `${Number(month)}월 ${Number(date)}일`;
}
