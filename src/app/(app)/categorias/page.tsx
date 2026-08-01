"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { fetchJson } from "@/lib/fetchJson";

type Category = {
  id: string;
  name: string;
  color: string;
  icon: string | null;
};

const PRESET_COLORS = ["#2563EB", "#7C3AED", "#10B981", "#F59E0B", "#EF4444", "#64748B"];

export default function CategoriasPage() {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function loadCategories() {
    try {
      const data = await fetchJson<Category[]>("/api/categories");
      if (data) setCategories(data);
    } catch (err) {
      console.error("Erro ao carregar categorias:", err);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  function resetForm() {
    setEditingId(null);
    setName("");
    setColor(PRESET_COLORS[0]);
    setError("");
  }

  function handleEdit(category: Category) {
    setEditingId(category.id);
    setName(category.name);
    setColor(category.color);
    setError("");
  }

  async function handleDelete(id: string) {
    if (!confirm("Excluir esta categoria? Os compromissos ligados a ela precisam ser reatribuídos.")) return;
    try {
      await fetchJson(`/api/categories/${id}`, { method: "DELETE" });
      if (editingId === id) resetForm();
      loadCategories();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Não foi possível excluir a categoria.");
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const url = editingId ? `/api/categories/${editingId}` : "/api/categories";
    const method = editingId ? "PUT" : "POST";
    try {
      await fetchJson(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, color }),
      });
      resetForm();
      loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar a categoria.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">Categorias</h2>
        <p className="text-sm text-muted-foreground">Organize seus compromissos por cor.</p>
      </div>

      <Card className="max-w-md space-y-4 p-5">
        <h3 className="text-sm font-semibold text-foreground">
          {editingId ? "Editar categoria" : "Nova categoria"}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nome"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex.: Trabalho"
          />
          <div className="space-y-1.5">
            <span className="text-sm font-medium text-foreground">Cor</span>
            <div className="flex flex-wrap items-center gap-2">
              {PRESET_COLORS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setColor(preset)}
                  aria-label={`Cor ${preset}`}
                  className="h-8 w-8 rounded-full"
                  style={{
                    background: preset,
                    outline: color === preset ? "2px solid var(--foreground)" : "none",
                    outlineOffset: 2,
                  }}
                />
              ))}
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-8 w-10 cursor-pointer rounded-control border border-border bg-transparent"
                aria-label="Cor personalizada"
              />
            </div>
          </div>
          {error && <p className="text-xs text-danger">{error}</p>}
          <div className="flex gap-2">
            <Button type="submit" loading={submitting}>
              {editingId ? "Salvar alterações" : "Criar categoria"}
            </Button>
            {editingId && (
              <Button type="button" variant="ghost" onClick={resetForm}>
                Cancelar
              </Button>
            )}
          </div>
        </form>
      </Card>

      <Card className="max-w-md p-5">
        <h3 className="mb-3 text-sm font-semibold text-foreground">Suas categorias</h3>
        {categories === null && <p className="text-sm text-muted-foreground">Carregando...</p>}
        {categories?.length === 0 && (
          <p className="text-sm text-muted-foreground">Nenhuma categoria ainda. Crie a primeira acima.</p>
        )}
        <div className="space-y-1">
          {categories?.map((category) => (
            <div key={category.id} className="flex items-center gap-3 rounded-control px-2 py-2 hover:bg-muted">
              <span
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ background: category.color }}
              />
              <span className="flex-1 text-sm text-foreground">{category.name}</span>
              <button
                onClick={() => handleEdit(category)}
                aria-label={`Editar ${category.name}`}
                className="text-muted-foreground hover:text-foreground"
              >
                <Pencil size={16} />
              </button>
              <button
                onClick={() => handleDelete(category.id)}
                aria-label={`Excluir ${category.name}`}
                className="text-muted-foreground hover:text-danger"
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
