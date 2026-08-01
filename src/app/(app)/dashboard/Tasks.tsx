"use client";

import { useState, type FormEvent } from "react";
import { Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { fetchJson } from "@/lib/fetchJson";
import type { DashboardTask } from "./types";

export function Tasks({ tasks, onChanged }: { tasks: DashboardTask[]; onChanged: () => void }) {
  const [title, setTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);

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
      onChanged();
    } catch (err) {
      console.error("Erro ao criar tarefa:", err);
    } finally {
      setSubmitting(false);
    }
  }

  // Marcar como concluída tira a tarefa desta lista (ela só mostra pendentes).
  async function complete(id: string) {
    try {
      await fetchJson(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: true }),
      });
      onChanged();
    } catch (err) {
      console.error("Erro ao concluir tarefa:", err);
    }
  }

  async function remove(id: string) {
    try {
      await fetchJson(`/api/tasks/${id}`, { method: "DELETE" });
      onChanged();
    } catch (err) {
      console.error("Erro ao excluir tarefa:", err);
    }
  }

  return (
    <Card>
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <h3 className="text-sm font-semibold text-foreground">Tarefas pendentes</h3>
        <span className="text-xs text-muted-foreground">
          {tasks.length} {tasks.length === 1 ? "tarefa" : "tarefas"}
        </span>
      </div>
      <div className="space-y-0.5 px-3 pb-2">
        {tasks.length === 0 && (
          <p className="px-2 py-4 text-sm text-muted-foreground">Nenhuma tarefa pendente.</p>
        )}
        {tasks.map((task) => (
          <div key={task.id} className="group flex items-center gap-3 rounded-control p-2.5 hover:bg-muted">
            <button
              onClick={() => complete(task.id)}
              aria-label={`Marcar "${task.title}" como concluída`}
              className="h-[18px] w-[18px] shrink-0 rounded-md border-2 border-border hover:border-success"
            />
            <span className="flex-1 truncate text-sm text-foreground">{task.title}</span>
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
      <form onSubmit={handleAdd} className="flex gap-2 px-5 pb-4 pt-1">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Nova tarefa..."
          className="h-9 flex-1 rounded-control border border-border bg-card px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary/40"
        />
        <button
          type="submit"
          disabled={submitting || !title.trim()}
          className="rounded-control bg-primary px-3 text-sm font-medium text-primary-foreground disabled:opacity-50"
        >
          Adicionar
        </button>
      </form>
    </Card>
  );
}
