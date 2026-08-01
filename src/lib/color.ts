// Adiciona transparência a uma cor hex (#RRGGBB + alfa em hex de 2 dígitos, ex.: "26" ~15%).
export function withAlpha(hex: string, alphaHex: string = "26"): string {
  return `${hex}${alphaHex}`;
}
