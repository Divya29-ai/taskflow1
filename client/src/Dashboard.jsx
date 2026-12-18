import { useEffect, useState } from "react";
import { api } from "./api.js";

const empty = { title: "", deadline: "" };

export default function Dashboard({ name, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null); // id of the task being edited
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");

  // Run a request, then reload the list. Returns true if it worked.
  async function run(request) {
    try {
      await request?.();
      setTasks(await api("/tasks"));
      setError("");
      return true;
    } catch (err) {
      if (err.status === 401) onLogout();
      else setError(err.message);
      return false;
    }
  }

  useEffect(() => { run(); }, []);

  function reset() {
    setForm(empty);
    setEditId(null);
  }

  async function save(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    const ok = await run(() =>
      editId ? api(`/tasks/${editId}`, "PUT", form) : api("/tasks", "POST", form)
    );
    if (ok) reset();
  }

  const done = tasks.filter((t) => t.completed).length;
  const visible = tasks.filter(
    (t) => filter === "all" || t.completed === (filter === "completed")
  );
  const today = new Date().toLocaleDateString("en-CA"); // local YYYY-MM-DD
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-4">
      <header className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">TaskFlow</h1>
        <div className="flex items-center gap-3">
          <span>Hi, {name}</span>
          <button className="link" onClick={onLogout}>Log out</button>
        </div>
      </header>

      <section className="rounded-2xl bg-teal-800 p-5 text-white">
        <div className="flex gap-8">
          <p><b className="block text-3xl">{tasks.length}</b>Total tasks</p>
          <p><b className="block text-3xl">{done}</b>Completed</p>
          <p><b className="block text-3xl">{tasks.length - done}</b>Pending</p>
        </div>
        <div className="mt-3 h-2 rounded-full bg-teal-950" aria-label={`${percent}% completed`}>
          <div className="h-2 rounded-full bg-amber-300" style={{ width: `${percent}%` }} />
        </div>
      </section>

      <form onSubmit={save} className="flex flex-col gap-2 sm:flex-row">
        <input className="input" placeholder="What do you need to do?" aria-label="Task title"
          value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <input type="date" className="input sm:w-44" aria-label="Deadline"
          value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
        <button className="btn whitespace-nowrap">{editId ? "Save changes" : "Add task"}</button>
        {editId && <button type="button" className="link" onClick={reset}>Cancel</button>}
      </form>
      {error && <p role="alert" className="text-red-600">{error}</p>}

      <nav className="flex gap-2">
        {["all", "pending", "completed"].map((f) => (
          <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}
            className={`cursor-pointer rounded-full px-4 py-1 capitalize ${filter === f ? "bg-slate-900 text-white" : "bg-white"}`}>
            {f}
          </button>
        ))}
      </nav>

      <ul className="space-y-2">
        {visible.map((t) => (
          <li key={t._id} className="flex items-center gap-3 rounded-xl bg-white p-3">
            <input type="checkbox" className="size-5 shrink-0 accent-teal-700" checked={t.completed}
              aria-label={`Mark ${t.title} completed`}
              onChange={() => run(() => api(`/tasks/${t._id}`, "PUT", { completed: !t.completed }))} />
            <div className="min-w-0 flex-1">
              <p className={`break-words ${t.completed ? "text-slate-400 line-through" : ""}`}>{t.title}</p>
              {t.deadline && (
                <p className={`text-sm ${!t.completed && t.deadline < today ? "text-red-600" : "text-slate-500"}`}>
                  Due {t.deadline}{!t.completed && t.deadline < today && " (overdue)"}
                </p>
              )}
            </div>
            <button className="link" onClick={() => { setEditId(t._id); setForm({ title: t.title, deadline: t.deadline }); }}>
              Edit
            </button>
            <button className="link" onClick={() => {
              if (!window.confirm("Delete this task?")) return;
              if (editId === t._id) reset();
              run(() => api(`/tasks/${t._id}`, "DELETE"));
            }}>
              Delete
            </button>
          </li>
        ))}
      </ul>
      {!visible.length && <p className="text-center text-slate-500">No tasks here. Add one above or change the filter.</p>}
    </main>
  );
}
