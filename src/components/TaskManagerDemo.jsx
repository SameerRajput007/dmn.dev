import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "todo-tasks";
const starter = [
  { id: "portfolio", text: "Finish portfolio design", done: true, important: true, when: "Today" },
  { id: "projects", text: "Build projects section", done: false, important: false, when: "Today" },
  { id: "resume", text: "Update my resume", done: false, important: false, when: "Tomorrow" },
  { id: "blog", text: "Write a blog post", done: true, important: false, when: "Yesterday" },
  { id: "react", text: "Learn advanced React patterns", done: false, important: true, when: "This week" },
];

function readTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved.filter((task) => typeof task?.id === "string" && typeof task?.text === "string") : starter;
  } catch { return starter; }
}

export default function TaskManagerDemo() {
  const [tasks, setTasks] = useState(readTasks);
  const [draft, setDraft] = useState("");
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState(null);

  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); } catch { /* Usable for this visit. */ } }, [tasks]);

  const visibleTasks = useMemo(() => tasks.filter((task) => {
    if (filter === "completed") return task.done;
    if (filter === "today") return task.when === "Today";
    if (filter === "important") return task.important;
    return true;
  }), [tasks, filter]);
  const remaining = tasks.filter((task) => !task.done).length;
  const addTask = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    setTasks((current) => [{ id, text, done: false, important: false, when: "Today" }, ...current]);
    setDraft("");
  };

  return (
    <div className="task-demo">
      <div className="task-demo__header"><span>YOUR TASKS</span><span>{remaining} TO DO</span></div>
      <form className="task-demo__form" onSubmit={addTask}>
        <label className="sr-only" htmlFor="task-demo-input">Add a task</label>
        <input id="task-demo-input" value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={120} placeholder="Add a task to try it…" />
        <button type="submit" aria-label="Add task">+</button>
      </form>
      <div className="task-demo__tools">
        <div className="task-demo__filters" role="group" aria-label="Filter tasks">
          {[["all", "All"], ["today", "Today"], ["completed", "Completed"], ["important", "Important"]].map(([value, label]) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}
        </div>
      </div>
      <ul className="task-demo__list" aria-label="Task list">
        {visibleTasks.length ? visibleTasks.map((task) => <li key={task.id}>
          <label><input type="checkbox" checked={task.done} onChange={() => setTasks((items) => items.map((item) => item.id === task.id ? { ...item, done: !item.done } : item))} />
            {editing === task.id ? <input className="task-demo__edit" autoFocus defaultValue={task.text} onBlur={(event) => { const text = event.target.value.trim(); if (text) setTasks((items) => items.map((item) => item.id === task.id ? { ...item, text } : item)); setEditing(null); }} onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); if (event.key === "Escape") setEditing(null); }} /> : <span className={task.done ? "is-done" : ""}>{task.text}</span>}
          </label>
          <span className="task-demo__when">{task.when}</span>
          <button type="button" className={task.important ? "is-important" : ""} aria-label={`${task.important ? "Unmark" : "Mark"} ${task.text} important`} onClick={() => setTasks((items) => items.map((item) => item.id === task.id ? { ...item, important: !item.important } : item))}>★</button>
          <button type="button" aria-label={`Edit ${task.text}`} onClick={() => setEditing(task.id)}>✎</button>
          <button type="button" aria-label={`Remove ${task.text}`} onClick={() => setTasks((items) => items.filter((item) => item.id !== task.id))}>×</button>
        </li>) : <li className="task-demo__empty">Nothing in this filter.</li>}
      </ul>
      <div className="task-demo__footer"><span>{tasks.filter((task) => task.done).length} of {tasks.length} complete · one step at a time</span><button type="button" onClick={() => setTasks((items) => items.filter((task) => !task.done))}>Clear completed</button></div>
      <p className="task-demo__storage" aria-live="polite">Progress is better than perfection · Saved only in this browser</p>
    </div>
  );
}
