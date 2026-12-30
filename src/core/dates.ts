/** Dates are "YYYY-MM-DD" text in the phone's own time zone. */
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const pad = (n: number) => String(n).padStart(2, "0");

export const iso = (year: number, month: number, day: number) => `${year}-${pad(month + 1)}-${pad(day)}`;
/** Never `toISOString()`: in Nepal that gives yesterday until 05:45. */
export const localISO = (d: Date) => iso(d.getFullYear(), d.getMonth(), d.getDate());
/** `month` counts from 0. */
export function parts(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return { year, month: month - 1, day };
}
export const daysIn = (year: number, month: number) => new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
/** 0 = Sunday. */
export const firstWeekday = (year: number, month: number) => new Date(Date.UTC(year, month, 1)).getUTCDay();
export function isDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const { year, month, day } = parts(date);
  return month >= 0 && month < 12 && day >= 1 && day <= daysIn(year, month);
}
const dayNumber = (date: string) => Date.parse(`${date}T00:00:00Z`) / 86_400_000;
export const daysBetween = (from: string, to: string) => dayNumber(to) - dayNumber(from);
export const addDays = (date: string, days: number) => new Date((dayNumber(date) + days) * 86_400_000).toISOString().slice(0, 10);
export const monthTitle = (year: number, month: number) => `${MONTHS[month]} ${year}`;
export const shortMonth = (date: string) => MONTHS[parts(date).month].slice(0, 3);
export const formatDate = (date: string) => `${parts(date).day} ${shortMonth(date)} ${parts(date).year}`;
