import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Circle, ClipboardList, Clock3, LoaderCircle, Plus, Search, SquarePen, Trash2, X } from 'lucide-react';
import api from './api.js';

const blank = { title: '', description: '', priority: 'medium', dueDate: '' };
const dateLabel = (value) => value ? new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [composer, setComposer] = useState(false);

  const loadTasks = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const { data } = await api.get('/tasks', { params: { search: query || undefined, status: filter === 'all' ? undefined : filter } });
      setTasks(data.data);
    } catch (e) { setError(e.response?.data?.message || 'Could not connect to the API. Check that the backend and MongoDB are running.'); }
    finally { setLoading(false); }
  }, [query, filter]);
  useEffect(() => { const timer = setTimeout(loadTasks, 250); return () => clearTimeout(timer); }, [loadTasks]);

  const counts = useMemo(() => ({ all: tasks.length, pending: tasks.filter((t) => !t.completed).length, completed: tasks.filter((t) => t.completed).length }), [tasks]);
  const openNew = () => { setEditing(null); setForm(blank); setComposer(true); };
  const openEdit = (task) => { setEditing(task._id); setForm({ title: task.title, description: task.description || '', priority: task.priority, dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '' }); setComposer(true); };
  const submit = async (event) => {
    event.preventDefault(); if (!form.title.trim()) return;
    setSaving(true); setError('');
    try {
      const payload = { ...form, title: form.title.trim(), dueDate: form.dueDate || null };
      if (editing) await api.patch(`/tasks/${editing}`, payload); else await api.post('/tasks', payload);
      setComposer(false); setForm(blank); setEditing(null); await loadTasks();
    } catch (e) { setError(e.response?.data?.message || 'Could not save this task. Please try again.'); }
    finally { setSaving(false); }
  };
  const toggle = async (task) => {
    setTasks((items) => items.map((item) => item._id === task._id ? { ...item, completed: !item.completed } : item));
    try { await api.patch(`/tasks/${task._id}/status`, { completed: !task.completed }); await loadTasks(); }
    catch (e) { setError(e.response?.data?.message || 'Could not update task status.'); await loadTasks(); }
  };
  const remove = async (task) => {
    setTasks((items) => items.filter((item) => item._id !== task._id));
    try { await api.delete(`/tasks/${task._id}`); }
    catch (e) { setError(e.response?.data?.message || 'Could not delete task.'); await loadTasks(); }
  };

  return <main className="page-shell">
    <header className="topbar"><a className="brand" href="#top"><span className="brand-mark"><Check size={17} strokeWidth={3} /></span><span>daymark<span className="brand-period">.</span></span></a><span className="top-note">A little more intentional, every day.</span><span className="today">YOUR TASKS</span></header>
    <section className="hero" id="top"><div className="eyebrow"><span className="eyebrow-line" /> YOUR PERSONAL SPACE</div><h1>Make room for<br /><em>what matters.</em></h1><p className="hero-copy">Small steps add up. Keep your focus, find your rhythm, and take today one task at a time.</p>
      <div className="summary"><div className="summary-icon"><ClipboardList size={18} /></div><div><strong>{counts.pending}</strong><span>left to do</span></div><span className="summary-divider" /><div><strong>{counts.completed}</strong><span>completed</span></div><span className="summary-date">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</span></div>
    </section>
    <section className="workspace"><div className="section-heading"><div><div className="eyebrow">YOUR LIST</div><h2>Today’s focus<span className="heading-dot">.</span></h2></div><button className="primary-btn" onClick={openNew}><Plus size={17} /> Add a task</button></div>
      <div className="toolbar"><div className="tabs">{[['all', 'All'], ['pending', 'To do'], ['completed', 'Done']].map(([value, label]) => <button key={value} className={`tab ${filter === value ? 'active' : ''}`} onClick={() => setFilter(value)}>{label}<span>{value === 'all' ? counts.all : value === 'pending' ? counts.pending : counts.completed}</span></button>)}</div><label className="search"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a task…" aria-label="Search tasks" />{query && <button onClick={() => setQuery('')} aria-label="Clear search"><X size={14} /></button>}</label></div>
      {error && <div className="error-banner" role="alert">{error}<button onClick={() => setError('')} aria-label="Dismiss error"><X size={16} /></button></div>}
      <div className="task-list">{loading ? <div className="state"><LoaderCircle className="spin" size={21} /> Loading your tasks…</div> : tasks.length ? tasks.map((task) => <article className={`task-card ${task.completed ? 'is-done' : ''}`} key={task._id}><button className="check-btn" aria-label={task.completed ? 'Mark as incomplete' : 'Mark as complete'} onClick={() => toggle(task)}>{task.completed ? <span className="checked"><Check size={14} /></span> : <Circle size={21} strokeWidth={1.5} />}</button><div className="task-main"><h3>{task.title}</h3>{task.description && <p>{task.description}</p>}<div className="task-meta"><span className={`priority priority-${task.priority}`}>{task.priority}</span>{task.dueDate && <span className="due"><Clock3 size={13} /> {dateLabel(task.dueDate)}</span>}</div></div><div className="task-actions"><button onClick={() => openEdit(task)} aria-label="Edit task"><SquarePen size={16} /></button><button className="delete-btn" onClick={() => remove(task)} aria-label="Delete task"><Trash2 size={16} /></button></div></article>) : <div className="empty"><div className="empty-icon"><ClipboardList size={24} /></div><h3>{query ? 'No matching tasks' : filter === 'completed' ? 'Nothing completed just yet' : 'Your list is clear'}</h3><p>{query ? 'Try another search phrase.' : 'Add a task to give your day a little direction.'}</p>{!query && filter !== 'completed' && <button className="text-btn" onClick={openNew}><Plus size={15} /> Create your first task</button>}</div>}</div>
    </section>
    <footer>One thing at a time. You’ve got this.</footer>
    {composer && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setComposer(false); }}><form className="task-form" onSubmit={submit}><div className="form-head"><div><div className="eyebrow">{editing ? 'REFINE YOUR PLAN' : 'MAKE A PLAN'}</div><h2>{editing ? 'Edit task' : 'New task'}<span className="heading-dot">.</span></h2></div><button type="button" className="close-btn" onClick={() => setComposer(false)} aria-label="Close"><X size={19} /></button></div><label className="field-label">Task name<input autoFocus maxLength="120" required placeholder="What would you like to get done?" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label><label className="field-label">A few details <span className="optional">OPTIONAL</span><textarea maxLength="1000" rows="3" placeholder="Add a note or a little context…" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label><div className="form-row"><label className="field-label">Priority<select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label><label className="field-label">Due date <span className="optional">OPTIONAL</span><input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} /></label></div><div className="form-actions"><button className="cancel-btn" type="button" onClick={() => setComposer(false)}>Cancel</button><button className="primary-btn" disabled={saving}>{saving ? <LoaderCircle className="spin" size={16} /> : <Plus size={16} />}{editing ? 'Save changes' : 'Add task'}</button></div></form></div>}
  </main>;
}
