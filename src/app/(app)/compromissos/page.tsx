"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Search, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { DateTimePicker } from "@/components/ui/DateTimePicker";
import { DatePicker } from "@/components/ui/DatePicker";
import { REMINDER_OPTIONS } from "@/lib/validation/event";
import { fetchJson } from "@/lib/fetchJson";

type Category = { id: string; name: string; color: string };
type Participant = { id: string; email: string };
type Notification = { id: string; sendAt: string; sent: boolean };

type Priority = "LOW" | "MEDIUM" | "HIGH";
type Status = "CONFIRMED" | "IN_PROGRESS" | "CANCELLED";

type Event = {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  start: string;
  end: string;
  status: Status;
  priority: Priority;
  categoryId: string;
  category: Category;
  participants: Participant[];
  notifications: Notification[];
};

const PRIORITY_LABEL: Record<Priority, string> = { LOW: "Baixa", MEDIUM: "Média", HIGH: "Alta" };
const STATUS_LABEL: Record<Status, string> = {
  CONFIRMED: "Confirmado",
  IN_PROGRESS: "Em andamento",
  CANCELLED: "Cancelado",
};
const STATUS_BADGE: Record<Status, "success" | "primary" | "danger"> = {
  CONFIRMED: "success",
  IN_PROGRESS: "primary",
  CANCELLED: "danger",
};

const selectClass =
  "h-10 rounded-control border border-border bg-card px-3 text-sm text-foreground outline-none " +
  "focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:border-primary";

function toInputValue(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const emptyForm = {
  title: "",
  description: "",
  location: "",
  start: "",
  end: "",
  categoryId: "",
  priority: "MEDIUM" as Priority,
  status: "CONFIRMED" as Status,
  participants: "",
  reminders: [] as number[],
};

export default function CompromissosPage() {
  const [events, setEvents] = useState<Event[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterFrom, setFilterFrom] = useState("");
  const [filterTo, setFilterTo] = useState("");
  const [filterPriority, setFilterPriority] = useState<Priority | "">("");
  const [filterStatus, setFilterStatus] = useState<Status | "">("");

  // Categorias só precisam ser carregadas uma vez (usadas no formulário e no filtro).
  useEffect(() => {
    fetchJson<Category[]>("/api/categories")
      .then((cats) => {
        if (!cats) return;
        setCategories(cats);
        setForm((f) => (f.categoryId ? f : { ...f, categoryId: cats[0]?.id ?? "" }));
      })
      .catch((err) => console.error("Erro ao carregar categorias:", err));
  }, []);

  function buildParams() {
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (filterCategory) params.set("category", filterCategory);
    if (filterFrom) params.set("from", new Date(filterFrom).toISOString());
    if (filterTo) params.set("to", new Date(filterTo).toISOString());
    if (filterPriority) params.set("priority", filterPriority);
    if (filterStatus) params.set("status", filterStatus);
    return params;
  }

  function reloadEvents() {
    fetchJson<Event[]>(`/api/events?${buildParams().toString()}`)
      .then((result) => {
        if (result) setEvents(result);
      })
      .catch((err) => console.error("Erro ao carregar compromissos:", err));
  }

  // Busca e filtros disparam uma nova consulta (com um pequeno atraso pra não buscar a cada tecla).
  useEffect(() => {
    const timeout = setTimeout(reloadEvents, 300);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, filterCategory, filterFrom, filterTo, filterPriority, filterStatus]);

  function resetForm() {
    setEditingId(null);
    setForm({ ...emptyForm, categoryId: categories[0]?.id ?? "" });
    setError("");
  }

  function handleEdit(event: Event) {
    setEditingId(event.id);
    const startMs = new Date(event.start).getTime();
    const reminders = event.notifications
      .map((n) => Math.round((startMs - new Date(n.sendAt).getTime()) / 60_000))
      .filter((minutes) => REMINDER_OPTIONS.some((o) => o.minutes === minutes));

    setForm({
      title: event.title,
      description: event.description ?? "",
      location: event.location ?? "",
      start: toInputValue(event.start),
      end: toInputValue(event.end),
      categoryId: event.categoryId,
      priority: event.priority,
      status: event.status,
      participants: event.participants.map((p) => p.email).join(", "),
      reminders,
    });
    setError("");
  }

  async function handleDelete(id: string) {
    if (!confirm("Excluir este compromisso?")) return;
    try {
      await fetchJson(`/api/events/${id}`, { method: "DELETE" });
      if (editingId === id) resetForm();
      reloadEvents();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Não foi possível excluir o compromisso.");
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.categoryId) {
      setError("Crie uma categoria antes de criar um compromisso.");
      return;
    }
    if (!form.start || !form.end) {
      setError("Preencha a data/hora de início e término.");
      return;
    }

    setSubmitting(true);
    const url = editingId ? `/api/events/${editingId}` : "/api/events";
    const method = editingId ? "PUT" : "POST";
    try {
      await fetchJson(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          start: new Date(form.start).toISOString(),
          end: new Date(form.end).toISOString(),
        }),
      });
      resetForm();
      reloadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar o compromisso.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">Compromissos</h2>
        <p className="text-sm text-muted-foreground">Crie, edite e acompanhe seus compromissos.</p>
      </div>

      <Card className="max-w-xl space-y-4 p-5">
        <h3 className="text-sm font-semibold text-foreground">
          {editingId ? "Editar compromisso" : "Novo compromisso"}
        </h3>

        {categories.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Você ainda não tem categorias.{" "}
            <a href="/categorias" className="font-medium text-primary">
              Crie uma categoria
            </a>{" "}
            antes de criar um compromisso.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Título"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Ex.: Reunião de projeto"
            />
            <Input
              label="Descrição"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Opcional"
            />
            <Input
              label="Local"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Opcional"
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <DateTimePicker
                label="Início"
                value={form.start}
                onChange={(v) => setForm({ ...form, start: v })}
              />
              <DateTimePicker
                label="Término"
                value={form.end}
                onChange={(v) => setForm({ ...form, end: v })}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-foreground">Categoria</label>
                <select
                  className={selectClass}
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-foreground">Prioridade</label>
                <select
                  className={selectClass}
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}
                >
                  {(Object.keys(PRIORITY_LABEL) as Priority[]).map((p) => (
                    <option key={p} value={p}>
                      {PRIORITY_LABEL[p]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-foreground">Status</label>
                <select
                  className={selectClass}
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as Status })}
                >
                  {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABEL[s]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Input
              label="Participantes"
              value={form.participants}
              onChange={(e) => setForm({ ...form, participants: e.target.value })}
              placeholder="E-mails separados por vírgula, ex.: ana@email.com, joao@email.com"
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground">Lembretes</label>
              <div className="flex flex-wrap gap-3">
                {REMINDER_OPTIONS.map((option) => {
                  const checked = form.reminders.includes(option.minutes);
                  return (
                    <label key={option.minutes} className="flex items-center gap-1.5 text-sm text-foreground">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            reminders: e.target.checked
                              ? [...form.reminders, option.minutes]
                              : form.reminders.filter((m) => m !== option.minutes),
                          })
                        }
                        className="h-4 w-4 rounded border-border accent-primary"
                      />
                      {option.label}
                    </label>
                  );
                })}
              </div>
            </div>

            {error && <p className="text-xs text-danger">{error}</p>}
            <div className="flex gap-2">
              <Button type="submit" loading={submitting}>
                {editingId ? "Salvar alterações" : "Criar compromisso"}
              </Button>
              {editingId && (
                <Button type="button" variant="ghost" onClick={resetForm}>
                  Cancelar
                </Button>
              )}
            </div>
          </form>
        )}
      </Card>

      <Card className="max-w-xl space-y-3 p-5">
        <h3 className="text-sm font-semibold text-foreground">Buscar e filtrar</h3>
        <div className="flex items-center gap-2 rounded-control bg-muted px-3 py-2">
          <Search size={16} className="text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por título, descrição, local, categoria ou participante..."
            className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-muted-foreground">Categoria</label>
            <select
              className={selectClass}
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="">Todas</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <DatePicker label="De" value={filterFrom} onChange={setFilterFrom} />
          <DatePicker label="Até" value={filterTo} onChange={setFilterTo} />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-muted-foreground">Prioridade</label>
            <select
              className={selectClass}
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value as Priority | "")}
            >
              <option value="">Todas</option>
              {(Object.keys(PRIORITY_LABEL) as Priority[]).map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_LABEL[p]}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-muted-foreground">Status</label>
            <select
              className={selectClass}
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as Status | "")}
            >
              <option value="">Todos</option>
              {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </select>
          </div>
        </div>
        {(search || filterCategory || filterFrom || filterTo || filterPriority || filterStatus) && (
          <button
            onClick={() => {
              setSearch("");
              setFilterCategory("");
              setFilterFrom("");
              setFilterTo("");
              setFilterPriority("");
              setFilterStatus("");
            }}
            className="text-xs font-medium text-primary"
          >
            Limpar filtros
          </button>
        )}
      </Card>

      <Card className="max-w-xl p-5">
        <h3 className="mb-3 text-sm font-semibold text-foreground">Seus compromissos</h3>
        {events === null && <p className="text-sm text-muted-foreground">Carregando...</p>}
        {events?.length === 0 && (
          <p className="text-sm text-muted-foreground">Nenhum compromisso encontrado.</p>
        )}
        <div className="space-y-1">
          {events?.map((event) => (
            <div key={event.id} className="flex items-center gap-3 rounded-control px-2 py-2.5 hover:bg-muted">
              <span className="h-8 w-1 shrink-0 rounded-full" style={{ background: event.category.color }} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-medium text-foreground">{event.title}</span>
                  <Badge variant={STATUS_BADGE[event.status]}>{STATUS_LABEL[event.status]}</Badge>
                </div>
                <div className="text-xs text-muted-foreground">
                  {new Date(event.start).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })} —{" "}
                  {new Date(event.end).toLocaleTimeString("pt-BR", { timeStyle: "short" })} · {event.category.name} ·{" "}
                  {PRIORITY_LABEL[event.priority]}
                  {event.participants.length > 0 &&
                    ` · ${event.participants.length} participante${event.participants.length > 1 ? "s" : ""}`}
                </div>
              </div>
              <button
                onClick={() => handleEdit(event)}
                aria-label={`Editar ${event.title}`}
                className="shrink-0 text-muted-foreground hover:text-foreground"
              >
                <Pencil size={16} />
              </button>
              <button
                onClick={() => handleDelete(event.id)}
                aria-label={`Excluir ${event.title}`}
                className="shrink-0 text-muted-foreground hover:text-danger"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
