// Written once per app: the use-case flow's wording → what the app shows.
// "15 Jan" is the next 15 January still ahead; "9 AM" is the "9:00 AM - 10:00 AM" slot.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "15 Jan" → the next 15 January after today (availability must start after today). */
export function toDate(dayMonth: string): Date {
  const [day, month] = dayMonth.trim().split(/\s+/);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const date = new Date(today.getFullYear(), MONTHS.indexOf(month), Number(day));
  return date > today ? date : new Date(today.getFullYear() + 1, MONTHS.indexOf(month), Number(day));
}

/** A day in the same month as `reference`, e.g. the "10" in "10–20 Jan". */
export const dayOf = (reference: Date, day: number) => new Date(reference.getFullYear(), reference.getMonth(), day);

export const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/** What the Material datepicker input accepts: 1/15/2027. */
export const toInput = (date: Date) => `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;

/** How booking cards show a date: Jan 15, 2027. */
export const toCard = (date: Date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

function hour24(time: string): { h: number; m: number } {
  const match = /^(\d{1,2})(?::(\d{2}))?\s*([AP]M)$/i.exec(time.trim());
  if (!match) throw new Error(`Not a time: "${time}"`);
  const h = Number(match[1]) % 12 + (match[3].toUpperCase() === 'PM' ? 12 : 0);
  return { h, m: Number(match[2] ?? 0) };
}

function format(h: number, m: number): string {
  const suffix = h % 24 >= 12 ? 'PM' : 'AM';
  return `${(h % 12) || 12}:${String(m).padStart(2, '0')} ${suffix}`;
}

/** "9 AM" → "9:00 AM", the start of the slot label. */
export const toSlotStart = (time: string) => { const { h, m } = hour24(time); return format(h, m); };

/** "9 AM" → "9:00 AM - 10:00 AM", the full slot label. */
export const toSlot = (time: string) => { const { h, m } = hour24(time); return `${format(h, m)} - ${format(h + 1, m)}`; };

export const sameList = (actual: string[], expected: string[]) =>
  actual.length === expected.length && actual.every((x, i) => x === expected[i]);

/**
 * The UI loads lists asynchronously, so a check reads until it holds or times out,
 * then fails with what it last saw.
 */
export async function eventually<T>(read: () => Promise<T>, holds: (value: T) => boolean, expectation: string, timeoutMs = 10_000): Promise<T> {
  const end = Date.now() + timeoutMs;
  let last: T;
  do {
    last = await read();
    if (holds(last)) return last;
    await new Promise(r => setTimeout(r, 250));
  } while (Date.now() < end);
  const seen = Array.isArray(last) ? `[${last.join(' | ')}]` : String(last);
  throw new Error(`Expected ${expectation}. Last seen: ${seen}`);
}
