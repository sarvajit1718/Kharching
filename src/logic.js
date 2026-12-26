const KEY = 'kharching';
export const EMPTY = { periods: [], expenses: [], categories: ['Food', 'Travel', 'Stationery', 'Misc'], topups: [] };
export const icon = (c) => ({ Food: '🍛', Travel: '🚌', Stationery: '✏️', Misc: '📦' }[c] ?? '🏷️');

// Checks saved or backup text; throws if it is not our data
export function parse(raw) {
  const data = { topups: [], ...JSON.parse(raw) };
  const lists = [data.periods, data.expenses, data.topups];
  if (!lists.every((l) => Array.isArray(l) && l.every((x) => Number.isFinite(x?.amount)))
    || !Array.isArray(data.categories) || !data.categories.every((c) => typeof c === 'string')) throw new Error('bad data');
  return data;
}

// ok:false means saved data is unreadable, so we must not overwrite it
export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ok: true, data: EMPTY };
    return { ok: true, data: parse(raw) };
  } catch { return { ok: false, data: EMPTY }; }
}
export function save(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; }
}

export const money = (paise) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: paise % 100 ? 2 : 0 }).format(paise / 100);

export function today() {
  const d = new Date();
  const two = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}
const utc = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
export const niceDate = (s) => new Date(utc(s)).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });

export function status(period, expenses, now = today()) {
  const [y, m, d] = period.startDate.split('-').map(Number);
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const end = Date.UTC(y, m, Math.min(d, lastDay)); // first day after the period
  const total = (end - utc(period.startDate)) / 864e5;
  const day = Math.floor((utc(now) - utc(period.startDate)) / 864e5) + 1;
  const spent = expenses.reduce((sum, e) => sum + e.amount, 0);
  const left = period.amount - spent;
  const daysLeft = Math.max(total - day + 1, 0);
  return {
    spent, left, daysLeft, ended: day > total,
    level: Math.min(Math.max(left / period.amount, 0), 1),
    warn: spent > period.amount * Math.min(day / total, 1),
    perDay: daysLeft ? Math.floor(Math.max(left, 0) / daysLeft) : 0,
  };
}

// Today's fair share of the money that was left this morning, minus today's spending
export function safeToday(s, expenses) {
  const spentToday = expenses.filter((e) => e.date === today()).reduce((sum, e) => sum + e.amount, 0);
  return s.daysLeft ? Math.floor(Math.max(s.left + spentToday, 0) / s.daysLeft) - spentToday : 0;
}

// Expenses entered at least twice with the same category, amount and note
export function frequent(expenses) {
  const seen = new Map();
  for (const { category, amount, note } of expenses) {
    const key = JSON.stringify([category, amount, note]);
    seen.set(key, { key, category, amount, note, count: (seen.get(key)?.count ?? 0) + 1 });
  }
  return [...seen.values()].filter((x) => x.count > 1).sort((a, b) => b.count - a.count).slice(0, 4);
}