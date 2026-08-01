"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { startOfDay } from "@/lib/date";
import { fetchJson } from "@/lib/fetchJson";

type Task = { id: string; title: string; dueDate: string | null; done: boolean };
type Tab = "pending" | "done" | "all";

const TABS: { key: Tab; label: string }[] = [
  { key: "pending", label: "Pendentes" },
  { key: "done", label: "Concluídas" },
  { key: "all", label: "Todas" },
];

const BUCKET_ORDER = ["Atrasadas", "Hoje", "Amanhã", "Esta semana", "Mais tarde", "Sem data"];

function bucketFor(dueDate: string | null, today: Date): string {
  if (!dueDate) return "Sem data";
  const days = Math.round((startOfDay(new Date(dueDate)).getTime() - today.getTime()) / 86_400_000);
  if (days < 0) return "Atrasadas";
  if (days === 0) return "Hoje";
  if (days === 1) return "Amanhã";
  if (days <= 7) return "Esta semana";
  return "Mais tarde";
}

export default function TarefasPage() {
  const [tab, setTab] = useState<Tab>("pending");
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [title, setTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback((activeTab: Tab) => {
    fetchJson<Task[]>(`/api/tasks?filter=${activeTab}`)
      .then((result) => {
        if (result) setTasks(result);
      })
      .catch((err) => console.error("Erro ao carregar tarefas:", err));
  }, []);

  useEffect(() => {
    load(tab);
  }, [tab, load]);

  useEffect(() => {
    fetchJson<Task[]>("/api/tasks?filter=pending")
      .then((result) => {
        if (result) setPendingCount(result.length);
      })
      .catch((err) => console.error("Erro ao contar tarefas pendentes:", err));
  }, [tasks]);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await fetchJson("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      setTitle("");
      load(tab);
    } catch (err) {
      console.error("Erro ao criar tarefa:", err);
    } finally {
      setSubmitting(false);
    }
  }

  async function toggle(task: Task) {
    try {
      await fetchJson(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: !task.done }),
      });
      load(tab);
    } catch (err) {
      console.error("Erro ao atualizar tarefa:", err);
    }
  }

  async function remove(id: string) {
    try {
      await fetchJson(`/api/tasks/${id}`, { method: "DELETE" });
      load(tab);
    } catch (err) {
      console.error("Erro ao excluir tarefa:", err);
    }
  }

  const today = startOfDay(new Date());
  const groups: { bucket: string; items: Task[] }[] = [];
  if (tasks) {
    for (const task of tasks) {
      const bucket = tab === "done" ? "Concluídas" : bucketFor(task.dueDate, today);
      const group = groups.find((g) => g.bucket === bucket);
      if (group) group.items.push(task);
      else groups.push({ bucket, items: [task] });
    }
    groups.sort((a, b) => BUCKET_ORDER.indexOf(a.bucket) - BUCKET_ORDER.indexOf(b.bucket));
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-foreground">Tarefas</h2>
        <p className="text-sm text-muted-foreground">Organize o que precisa ser feito.</p>
      </div>

      <Card className="max-w-xl p-5">
        <form onSubmit={handleAdd} className="mb-4 flex gap-2">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nova tarefa..."
            className="h-10 flex-1 rounded-control border border-border bg-card px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary/40"
          />
          <button
            type="submit"
            disabled={submitting || !title.trim()}
            className="rounded-control bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50"
          >
            Adicionar
          </button>
        </form>

        <div className="mb-4 flex gap-1 rounded-control bg-muted p-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={
                "flex-1 rounded-control px-3 py-1.5 text-xs font-medium transition-colors " +
                (tab === t.key
                  ? "bg-card text-foreground shadow-card"
                  : "text-muted-foreground hover:text-foreground")
              }
            >
              {t.label}
              {t.key === "pending" && pendingCount > 0 ? ` (${pendingCount})` : ""}
            </button>
          ))}
        </div>

        {tasks === null && <p className="text-sm text-muted-foreground">Carregando...</p>}
        {tasks?.length === 0 && (
          <p className="text-sm text-muted-foreground">Nenhuma tarefa aqui.</p>
        )}

        <div className="space-y-4">
          {groups.map((group) => (
            <div key={group.bucket}>
              <h3 className="mb-1 text-xs font-semibold uppercase text-muted-foreground">{group.bucket}</h3>
              <div className="space-y-0.5">
                {group.items.map((task) => (
                  <div key={task.id} className="group flex items-center gap-3 rounded-control p-2.5 hover:bg-muted">
                    <button
                      onClick={() => toggle(task)}
                      aria-label={task.done ? `Reabrir "${task.title}"` : `Concluir "${task.title}"`}
                      className={
                        "flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border-2 " +
                        (task.done ? "border-success bg-success" : "border-border")
                      }
                    >
                      {task.done && <span className="h-2 w-2 rounded-sm bg-white" />}
                    </button>
                    <span
                      className={
                        "flex-1 truncate text-sm " +
                        (task.done ? "text-muted-foreground line-through" : "text-foreground")
                      }
                    >
                      {task.title}
                    </span>
                    {task.dueDate && (
                      <span className="shrink-0 text-xs font-medium text-muted-foreground">
                        {new Date(task.dueDate).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}
                      </span>
                    )}
                    <button
                      onClick={() => remove(task.id)}
                      aria-label={`Excluir "${task.title}"`}
                      className="shrink-0 text-muted-foreground opacity-0 hover:text-danger group-hover:opacity-100"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
