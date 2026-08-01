import { createClient } from "@/lib/supabase/server";

// Descobre o usuário logado (via cookie de sessão) para uso nas rotas de API.
// Retorna null se ninguém estiver autenticado.
export async function getAuthUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}
