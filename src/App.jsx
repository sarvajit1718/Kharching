import { useState } from 'react';
import { History, Insights } from './Views.jsx';
import Popup from './Popup.jsx';
import { load, save, parse, icon, money, niceDate, status, safeToday, frequent, today } from './logic.js';

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export default function App() {
  const [start] = useState(load);
  const [data, setData] = useState(start.data);
  const [popup, setPopup] = useState(null);
  const [tab, setTab] = useState('Home');
  const [undo, setUndo] = useState(null);
  const [failed, setFailed] = useState(false);
  const [restore, setRestore] = useState(null);
  const [notice, setNotice] = useState('');

  if (!start.ok) return <main><p role="alert">Your saved data could not be read. It has not been changed.</p></main>;

  const period = data.periods.at(-1);
  const list = period ? data.expenses.filter((e) => e.periodId === period.id).sort((a, b) => b.date.localeCompare(a.date)) : [];
  const extras = period ? data.topups.filter((t) => t.periodId === period.id) : [];
  const budget = period ? period.amount + extras.reduce((sum, t) => sum + t.amount, 0) : 0;
  const s = period && status({ ...period, amount: budget }, list);
  const safe = s && !s.ended ? safeToday(s, list) : null;
  const quick = frequent(data.expenses);

  function update(next) {
    setUndo(null);
    setData(next);
    setFailed(!save(next));
  }
  function savePopup({ amount, date, category, note }) {
    const { kind, item } = popup;
    if (kind === 'money') {
      const entry = { id: item?.id ?? newId(), amount, startDate: date };
      update({ ...data, periods: item ? data.periods.map((p) => (p.id === item.id ? entry : p)) : [...data.periods, entry] });
    } else if (kind === 'topup') {
      update({ ...data, topups: [...data.topups, { id: newId(), periodId: period.id, amount, date, note }] });
    } else {
      const entry = { id: item?.id ?? newId(), periodId: period.id, amount, date, category, note };
      update({ ...data, expenses: item ? data.expenses.map((e) => (e.id === item.id ? entry : e)) : [...data.expenses, entry] });
    }
    setPopup(null);
  }
  function addCategory(clean) {
    if (!clean || data.categories.some((c) => c.toLowerCase() === clean.toLowerCase())) return;
    update({ ...data, categories: [...data.categories, clean] });
  }
  // Make a change and offer to take it back
  function change(next, message) {
    update(next);
    setUndo({ message, previous: data });
  }
  function quickAdd({ category, amount, note }) {
    const entry = { id: newId(), periodId: period.id, amount, date: today(), category, note };
    change({ ...data, expenses: [...data.expenses, entry] }, `Added ${money(amount)} for ${category}`);
  }

  function download() {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
    link.download = 'kharching-backup.json';
    link.click();
    URL.revokeObjectURL(link.href);
  }
  async function pickFile(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try { setRestore(parse(await file.text())); setNotice(''); }
    catch { setRestore(null); setNotice('That file is not a Kharching backup.'); }
  }

  return (
    <main>
      <header>
        <h1>{new Date().toLocaleDateString('en-IN', { month: 'long' })} wallet</h1>
        <div className="actions">
          <button className="plain" onClick={() => setPopup({ kind: 'money' })}>New month</button>
          <button className="plain" disabled={!period} onClick={() => setPopup({ kind: 'topup' })}>Add money</button>
          <button disabled={!period} onClick={() => setPopup({ kind: 'expense' })}>+ Add expense</button>
        </div>
      </header>
      {failed && <p role="alert" className="error">Could not save. This change will be lost on refresh.</p>}

      <nav aria-label="Views">
        {['Home', 'History', 'Insights'].map((t) => (
          <button key={t} aria-current={tab === t ? 'page' : undefined} onClick={() => setTab(t)}>{t}</button>
        ))}
      </nav>

      <div className="view" key={tab}>
        {tab === 'Home' && (
          <div className="columns">
            <section className={`tank ${s?.warn ? 'warn' : ''}`}>
              {s?.level > 0 && <div className="liquid" style={{ height: `${s.level * 100}%` }} />}
              <div className="amount">
                {s ? (
                  <>
                    <strong key={s.left}>{s.left < 0 ? `Over by ${money(-s.left)}` : money(s.left)}</strong>
                    <span>{s.left < 0 ? 'spent beyond' : 'left of'} {money(budget)}</span>
                    <button className="link" onClick={() => setPopup({ kind: 'money', item: period })}>Correct this amount</button>
                  </>
                ) : <span>Press “New month” to fill your tank.</span>}
              </div>
            </section>
            <div className="stack">
              {s?.ended && <p className="banner">This month is over. Start a new month when the money arrives.</p>}
              {safe !== null && (
                <section className={`card today ${safe < 0 ? 'over' : ''}`}>
                  <span>{safe < 0 ? 'Over today’s share by' : 'Safe to spend today'}</span>
                  <strong>{money(Math.abs(safe))}</strong>
                  <span>{s.daysLeft} days left{s.warn && ', and you are spending faster than planned'}</span>
                </section>
              )}
              {period && (
                <section className="card">
                  <h2>One-tap add</h2>
                  <div className="actions">
                    {quick.map((q) => (
                      <button className="plain" key={q.key} onClick={() => quickAdd(q)}>{icon(q.category)} {q.note || q.category} {money(q.amount)}</button>
                    ))}
                  </div>
                  {!quick.length && <p>Add the same expense twice and it appears here.</p>}
                </section>
              )}
            </div>
          </div>
        )}
        {tab === 'History' && (
          <div className="stack">
            <History expenses={list} extras={extras}
              onEdit={(item) => setPopup({ kind: 'expense', item })}
              onDelete={(x) => change({ ...data, expenses: data.expenses.filter((e) => e.id !== x.id) }, 'Expense deleted')}
              onRemoveExtra={(x) => change({ ...data, topups: data.topups.filter((t) => t.id !== x.id) }, 'Added money removed')} />
          </div>
        )}
        {tab === 'Insights' && <Insights data={data} onAddCategory={addCategory} />}
      </div>
      {undo && (
        <div className="toast" role="status">{undo.message}<button className="plain" onClick={() => update(undo.previous)}>Undo</button></div>
      )}
      <footer className="actions">
        <button className="plain" onClick={download}>Download backup</button>
        <label className="file">Restore backup<input type="file" accept=".json" onChange={pickFile} /></label>
      </footer>
      {notice && <p role="alert" className="error">{notice}</p>}
      {restore && (
        <p className="banner actions">Replace everything here with the backup?
          <button onClick={() => { update(restore); setRestore(null); }}>Yes, restore</button>
          <button className="plain" onClick={() => setRestore(null)}>Cancel</button>
        </p>
      )}
      {popup && (
        <Popup {...popup} categories={data.categories}
          minDate={popup.kind !== 'money' ? period.startDate : undefined}
          warning={popup.kind === 'money' && !popup.item && period ? `This replaces your current month (${money(budget)}). For extra money, use “Add money” instead.` : ''}
          onSave={savePopup} onClose={() => setPopup(null)} />
      )}
    </main>
  );
}