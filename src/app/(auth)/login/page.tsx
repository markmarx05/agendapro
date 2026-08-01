"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import { translateAuthError } from "@/lib/authErrors";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError(translateAuthError(signInError.message));
      setLoading(false);
      return;
    }

    // Garante que o perfil existe na tabela User (cobre o caso de o cadastro
    // ter exigido confirmação de e-mail antes de conseguirmos criar o perfil).
    const user = data.user;
    if (user) {
      const { data: existing } = await supabase
        .from("User")
        .select("id")
        .eq("id", user.id)
        .maybeSingle();

      if (!existing) {
        const now = new Date().toISOString();
        const { error: profileError } = await supabase.from("User").insert({
          id: user.id,
          name: (user.user_metadata?.name as string | undefined) ?? user.email!.split("@")[0],
          email: user.email!,
          createdAt: now,
          updatedAt: now,
        });
        // Não bloqueia o login por isso — só avisa no console para debug.
        if (profileError) console.error("Erro ao criar perfil:", profileError.message);
      }
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <Card className="w-full max-w-sm p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-foreground">Entrar</h1>
        <p className="text-sm text-muted-foreground">Acesse sua conta do AgendaPro</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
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
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
        />
        {error && <p className="text-xs text-danger">{error}</p>}
        <Button type="submit" className="w-full" loading={loading}>
          Entrar
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Não tem conta?{" "}
        <Link href="/cadastro" className="font-medium text-primary">
          Criar conta
        </Link>
      </p>
    </Card>
  );
}
