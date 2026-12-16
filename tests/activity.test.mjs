import assert from "node:assert/strict";
import test from "node:test";
import { buildActivity } from "../src/lib/activity.ts";

const at = (iso) => new Date(iso);
const logs = [
  at("2026-12-15T02:10:00+09:00"),
  at("2026-12-16T02:10:00+09:00"),
  at("2026-12-16T02:20:00+09:00"),
  at("2026-12-17T02:10:00+09:00"),
];

test("오늘 기록이 있으면 오늘부터 연속 일수를 센다", () => {
  const a = buildActivity(logs, at("2026-12-17T12:00:00+09:00"));
  assert.equal(a.todayCount, 1);
  assert.equal(a.currentStreak, 3);
});

test("오늘 기록이 아직 없으면 어제까지의 연속을 유지한다", () => {
  const a = buildActivity(logs, at("2026-12-18T01:00:00+09:00"));
  assert.equal(a.todayCount, 0);
  assert.equal(a.currentStreak, 3);
  assert.equal(a.lastDay, "2026-12-17");
});

test("하루를 건너뛰면 연속이 끊긴다", () => {
  const a = buildActivity(logs, at("2026-12-19T12:00:00+09:00"));
  assert.equal(a.currentStreak, 0);
  assert.equal(a.longestStreak, 3);
});

test("서울 자정 직후 기록은 그날로 센다", () => {
  const a = buildActivity([at("2026-12-16T15:30:00Z")], at("2026-12-17T09:00:00+09:00"));
  assert.equal(a.todayCount, 1);
});

test("잔디는 월요일에 시작하는 주 단위다", () => {
  const a = buildActivity(logs, at("2026-12-17T12:00:00+09:00"));
  assert.equal(a.weeks[0][0].day, "2026-12-14");
  assert.equal(a.weeks.at(-1).at(-1).count, null);
});
