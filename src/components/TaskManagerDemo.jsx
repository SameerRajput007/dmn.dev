import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "dmn-dev-task-demo-v1";

function readTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved)
      ? saved.filter((task) => typeof task?.id === "string" && typeof task?.text === "string")
      : [];
  } catch {
    return [];
  }
}

export default function TaskManagerDemo() {
  const [tasks, setTasks] = useState(readTasks);
  const [draft, setDraft] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // The demo still works for this visit when browser storage is unavailable.
    }
  }, [tasks]);

  const visibleTasks = useMemo(
    () => tasks.filter((task) => filter === "all" || (filter === "done" ? task.done : !task.done)),
    [tasks, filter],
  );
  const remaining = tasks.filter((task) => !task.done).length;

  const addTask = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    setTasks((current) => [{ id, text, done: false }, ...current]);
    setDraft("");
  };

  const toggleTask = (id) => {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, done: !task.done } : task));
  };

  const removeTask = (id) => {
    setTasks((current) => current.filter((task) => task.id !== id));
  };

  return (
    <div className="task-demo">
      <form className="task-demo__form" onSubmit={addTask}>
        <label className="sr-only" htmlFor="task-demo-input">Add a task</label>
        <input
          id="task-demo-input"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={120}
          placeholder="Add a task to try it…"
        />
        <button type="submit" aria-label="Add task">+</button>
      </form>
      <div className="task-demo__tools">
        <div className="task-demo__filters" role="group" aria-label="Filter tasks">
          {[
            ["all", "All"],
            ["open", "To do"],
            ["done", "Done"],
          ].map(([value, label]) => (
            <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>
              {label}
            </button>
          ))}
        </div>
        <span>{remaining} left</span>
      </div>
      <ul className="task-demo__list" aria-label="Task list">
        {visibleTasks.length ? visibleTasks.map((task) => (
          <li key={task.id}>
            <label>
              <input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)} />
              <span className={task.done ? "is-done" : ""}>{task.text}</span>
            </label>
            <button type="button" aria-label={`Remove ${task.text}`} onClick={() => removeTask(task.id)}>×</button>
          </li>
        )) : <li className="task-demo__empty">{tasks.length ? "Nothing in this filter." : "Your first task goes here."}</li>}
      </ul>
      <p className="task-demo__storage" aria-live="polite">Saved only in this browser</p>
    </div>
  );
}
