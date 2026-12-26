import { useState } from 'react';
import { icon, money, niceDate, today } from './logic.js';

const COLORS = ['#16324a', '#2f8fce', '#e07a1f', '#2f7d5b', '#8a4fbd', '#c2416b', '#7a6a2f'];
const total = (list) => list.reduce((sum, x) => sum + x.amount, 0);

export function History({ expenses, extras, onEdit, onDelete, onRemoveExtra }) {
  const all = [...expenses, ...extras];
  const days = [...new Set(all.map((x) => x.date))].sort().reverse();
  if (!days.length) return <section className="card"><p>Nothing here yet. Add your first expense.</p></section>;
  return days.map((day) => (
    <section className="card" key={day}>
      <div className="row"><h2>{day === today() ? 'Today' : niceDate(day)}</h2><b>{money(total(expenses.filter((e) => e.date === day)))} spent</b></div>
      {all.filter((x) => x.date === day).map((x) => (
        <div className="row entry" key={x.id}>
          <span>{x.category ? `${icon(x.category)} ${x.category}` : '💰 Money added'}{x.note && `: ${x.note}`}</span>
          <span className="actions">
            <b>{x.category ? '' : '+'}{money(x.amount)}</b>
            {x.category && <button className="link" onClick={() => onEdit(x)}>Edit</button>}
            <button className="link" onClick={() => (x.category ? onDelete(x) : onRemoveExtra(x))}>Delete</button>
          </span>
        </div>
      ))}
    </section>
  ));
}

export function Insights({ data, onAddCategory }) {
  const [periodId, setPeriodId] = useState(data.periods.at(-1)?.id);
  const [picked, setPicked] = useState(null);
  const [name, setName] = useState('');
  const list = data.expenses.filter((e) => e.periodId === periodId);
  const all = total(list);
  const ranked = data.categories
    .map((c, i) => ({ c, color: COLORS[i % COLORS.length], value: total(list.filter((e) => e.category === c)) }))
    .filter((r) => r.value).sort((a, b) => b.value - a.value);
  const focus = ranked.find((r) => r.c === picked);
  let before = 0;
  return (
    <section className="card">
      <select aria-label="Month" value={periodId ?? ''} onChange={(e) => setPeriodId(e.target.value)}>
        {data.periods.map((p) => <option key={p.id} value={p.id}>From {niceDate(p.startDate)}, {money(p.amount)}</option>)}
      </select>
      <div className="insights">
        <div className="donut">
          <svg viewBox="0 0 42 42" aria-hidden="true">
            {ranked.map((r) => {
              const share = (r.value / all) * 100;
              const offset = 25 - before;
              before += share;
              return <circle key={r.c} cx="21" cy="21" r="15.9" pathLength="100" stroke={r.color}
                className={picked === r.c ? 'on' : ''} strokeDasharray={`${share} ${100 - share}`} strokeDashoffset={offset}
                onClick={() => setPicked(r.c)} />;
            })}
          </svg>
          <div><strong>{money(focus ? focus.value : all)}</strong><span>{focus ? focus.c : 'spent'}</span></div>
        </div>
        <div>
          {!ranked.length && <p>No spending in this month.</p>}
          {ranked.map((r) => (
            <button key={r.c} className="rank" aria-pressed={picked === r.c} onClick={() => setPicked(picked === r.c ? null : r.c)}>
              <i style={{ background: r.color }} /><span>{icon(r.c)} {r.c}</span><span>{Math.round((r.value / all) * 100)}%</span><b>{money(r.value)}</b>
            </button>
          ))}
        </div>
      </div>
      <form className="actions" onSubmit={(e) => { e.preventDefault(); onAddCategory(name.trim()); setName(''); }}>
        <input aria-label="New category name" placeholder="New category" maxLength={24} value={name} onChange={(e) => setName(e.target.value)} />
        <button className="plain">Add category</button>
      </form>
    </section>
  );
}