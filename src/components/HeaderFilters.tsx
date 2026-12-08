"use client";
import { useMemo } from "react";
import MultiSelect from "@/components/MultiSelect";
import { useCustomers, useProjects } from "@/lib/client";
import { useFilters } from "@/lib/filters";

/**
 * The customer + project filters, in the top row. The project control is also what the timer
 * starts on, so there is a single project picker for the whole app.
 */
export default function HeaderFilters() {
  const f = useFilters();
  const { data: customers } = useCustomers();
  const { data: projects } = useProjects();

  const customerOptions = useMemo(
    () => (customers ?? []).filter((c) => !c.archived || f.customers.includes(c.id)).map((c) => ({ id: c.id, label: c.name, color: c.color })),
    [customers, f.customers],
  );
  const projectOptions = useMemo(() => {
    const allowed = f.customers.length ? new Set(f.customers) : null;
    return (projects ?? [])
      .filter((p) => (!p.archived || f.projects.includes(p.id)) && (!allowed || allowed.has(p.customer_id)))
      .map((p) => ({ id: p.id, label: `${p.favorite ? "★ " : ""}${p.name}`, group: p.customer_name }));
  }, [projects, f.customers, f.projects]);

  const projectsOf = (cid: number) => (projects ?? []).filter((p) => p.customer_id === cid).map((p) => p.id);
  const filtered = f.customers.length > 0 || f.projects.length > 0;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <MultiSelect compact label="Customers" allLabel="All" options={customerOptions} selected={f.customers}
        onChange={(ids) => f.setSelection(ids, ids.length ? f.projects.filter((p) => ids.some((c) => projectsOf(c).includes(p))) : f.projects)} />
      <MultiSelect compact label="Projects" allLabel="All" options={projectOptions} selected={f.projects} onChange={(ids) => f.setSelection(f.customers, ids)} />
      {filtered && <button className="px-1 text-sm text-indigo-600 underline" onClick={f.clearFilters} title="Show all customers and projects">Clear</button>}
    </div>
  );
}
