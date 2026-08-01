"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import { translateAuthError } from "@/lib/authErrors";

export default function CadastroPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSuccessMessage("");
    setLoading(true);

    const supabase = createClient();
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });

    if (signUpError) {
      setError(translateAuthError(signUpError.message));
      setLoading(false);
      return;
    }

    if (data.session && data.user) {
      // Confirmação de e-mail desligada no projeto: já está logado, cria o perfil agora.
      const now = new Date().toISOString();
      const { error: profileError } = await supabase
        .from("User")
        .insert({ id: data.user.id, name, email, createdAt: now, updatedAt: now });

      if (profileError) {
        setError(
          `Conta criada, mas não consegui salvar o perfil (${profileError.message}). Verifique se a tabela "User" já existe no Supabase.`
        );
        setLoading(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
      return;
    }

    // Confirmação de e-mail exigida: o perfil será criado no primeiro login
    // (ver src/app/(auth)/login/page.tsx).
    setLoading(false);
    setSuccessMessage("Conta criada! Verifique seu e-mail para confirmar antes de entrar.");
  }

  return (
    <Card className="w-full max-w-sm p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-foreground">Criar conta</h1>
        <p className="text-sm text-muted-foreground">Comece a organizar sua agenda</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Nome"
          autoComplete="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Seu nome"
        />
        <Input
          label="E-mail"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="voce@email.com"
        />
        <Input
          label="Senha"
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Mínimo 6 caracteres"
        />
        {error && <p className="text-xs text-danger">{error}</p>}
        {successMessage && <p className="text-xs text-success">{successMessage}</p>}
        <Button type="submit" className="w-full" loading={loading}>
          Criar conta
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Já tem conta?{" "}
        <Link href="/login" className="font-medium text-primary">
          Entrar
        </Link>
      </p>
    </Card>
  );
}
