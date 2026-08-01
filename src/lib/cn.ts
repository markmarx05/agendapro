type ClassValue = string | false | null | undefined;

// Combina nomes de classe, descartando os falsy (ex.: condição && "classe")
export function cn(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(" ");
}
