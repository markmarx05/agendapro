const MESSAGES: Record<string, string> = {
  "Invalid login credentials": "E-mail ou senha inválidos.",
  "User already registered": "Este e-mail já está cadastrado.",
  "Password should be at least 6 characters": "A senha precisa ter pelo menos 6 caracteres.",
  "Email not confirmed": "Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada.",
  "Signups not allowed for this instance":
    "Cadastro de novos usuários está desativado neste projeto Supabase. Ative em Authentication → Sign In / Providers → \"Allow new users to sign up\".",
};

export function translateAuthError(message: string): string {
  return MESSAGES[message] ?? message;
}
