"use client";
import { useEffect, useMemo, useState } from "react";
import { api, lastProject, projectLabel, rememberProject, type Entry, useProjects } from "@/lib/client";
import { useFilters } from "@/lib/filters";

function elapsed(since: string) {
  const s = Math.max(0, Math.floor((Date.now() - Date.parse(since)) / 1000));
  const p = (n: number) => String(n).padStart(2, "0");
  return `${Math.floor(s / 3600)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`;
}

/**
 * Timer. The project comes from the header project filter: exactly one selected project starts
 * straight away; none or several ask you to pick one first.
 */
export default function TimerBar() {
  const f = useFilters();
  const { data: projects } = useProjects();
  const [running, setRunning] = useState<Entry | null>(null);
  const [desc, setDesc] = useState("");
  const [choosing, setChoosing] = useState(false);
  const [, tick] = useState(0);
  const [err, setErr] = useState("");

  useEffect(() => { api<Entry | null>("/api/timer").then(setRunning).catch(() => {}); }, []);
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(t); }, []);

  const active = useMemo(() => (projects ?? []).filter((p) => !p.archived), [projects]);
  // candidates for the picker: the selected projects, else everything allowed by the customer filter
  const candidates = useMemo(() => {
    if (f.projects.length) return active.filter((p) => f.projects.includes(p.id));
    if (f.customers.length) return active.filter((p) => f.customers.includes(p.customer_id));
    return active;
  }, [active, f.projects, f.customers]);
  const single = f.projects.length === 1 ? active.find((p) => p.id === f.projects[0]) : undefined;

  async function start(projectId: number) {
    try {
      setErr(""); setChoosing(false); rememberProject(projectId);
      setRunning(await api<Entry>("/api/timer/start", "POST", { project_id: projectId, description: desc }));
      setDesc("");
    } catch (e) { setErr((e as Error).message); }
  }
  async function stop() {
    await api("/api/timer/stop", "POST");
    setRunning(null);
    window.dispatchEvent(new Event("entries-changed"));
  }

  if (running?.timer_started_at) {
    return (
      <div className="flex w-full flex-wrap items-center gap-2 text-sm md:w-auto">
        <span className="inline-block h-2 w-2 rounded-full" style={{ background: running.color }} />
        <span className="max-w-40 truncate">{running.customer_name} / {running.project_name}</span>
        <span className="font-mono tabular-nums">{elapsed(running.timer_started_at)}</span>
        <button className="btn btn-danger" onClick={stop}>Stop</button>
      </div>
    );
  }

  const last = lastProject();
  return (
    <div className="flex w-full items-center gap-2 md:w-auto" title={err}>
      <input className="input min-w-0 flex-1 md:w-48 md:flex-none" placeholder={single ? `Start on ${single.name}…` : "What are you doing?"} value={desc} onChange={(e) => setDesc(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") { if (single) start(single.id); else setChoosing(true); } }} />
      {choosing ? (
        <select className="input w-44" autoFocus defaultValue="" onChange={(e) => e.target.value && start(Number(e.target.value))} onBlur={() => setChoosing(false)}>
          <option value="">Pick a project…</option>
          {[...candidates].sort((a, b) => Number(String(b.id) === last) - Number(String(a.id) === last)).map((p) => <option key={p.id} value={p.id}>{projectLabel(p)}</option>)}
        </select>
      ) : (
        <button className="btn btn-primary" disabled={candidates.length === 0} title={single ? `Start timer on ${projectLabel(single)}` : "Pick the project when you start (or select one in the Projects filter)"}
          onClick={() => (single ? start(single.id) : setChoosing(true))}>Start</button>
      )}
    </div>
  );
}
