import { redirect } from "next/navigation";

// O middleware já garante que só chega aqui quem está logado
// (quem não está logado é redirecionado para /login antes disso).
export default function Home() {
  redirect("/dashboard");
}
