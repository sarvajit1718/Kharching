import { useEffect, useRef, useState } from 'react';
import { icon, today } from './logic.js';

// kind: 'money' (new month), 'topup' or 'expense'
export default function Popup({ kind, item, categories, minDate, warning, onSave, onClose }) {
  const ref = useRef(null);
  const [form, setForm] = useState({
    amount: item ? item.amount / 100 : '',
    date: item?.date ?? item?.startDate ?? today(),
    category: item?.category ?? categories[0],
    note: item?.note ?? '',
  });
  const [error, setError] = useState('');
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  function submit(e) {
    e.preventDefault();
    const amount = Math.round(Number(form.amount) * 100);
    if (!(amount > 0)) return setError('Enter an amount above zero.');
    if (!form.date || form.date > today()) return setError('Pick today or an earlier date.');
    if (minDate && form.date < minDate) return setError('That date is before this money arrived.');
    onSave({ ...form, amount });
  }

  return (
    <dialog ref={ref} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <h2>{kind === 'money' ? (item ? 'Correct this amount' : 'Start a new month') : kind === 'topup' ? 'Add money to this month' : item ? 'Edit expense' : 'Add expense'}</h2>
        {warning && <p className="banner">{warning}</p>}
        <label>Amount (₹)<input autoFocus type="number" step="0.01" value={form.amount} onChange={set('amount')} /></label>
        {kind === 'expense' && (
          <div className="picker" role="group" aria-label="Category">
            {categories.map((c) => (
              <button type="button" key={c} aria-pressed={form.category === c} onClick={() => setForm({ ...form, category: c })}>
                <span aria-hidden="true">{icon(c)}</span>{c}
              </button>
            ))}
          </div>
        )}
        <label>Date<input type="date" min={minDate} max={today()} value={form.date} onChange={set('date')} /></label>
        {kind !== 'money' && <label>Note (optional)<input value={form.note} onChange={set('note')} /></label>}
        {error && <p role="alert" className="error">{error}</p>}
        <div className="actions">
          <button type="button" className="plain" onClick={onClose}>Cancel</button>
          <button>{warning ? 'Start new month' : 'Save'}</button>
        </div>
      </form>
    </dialog>
  );
}