# Design System

Os "tokens" (valores fixos) que dão o visual do AgendaPro. Estes valores vieram do seu
mockup e já estão usados no protótipo do dashboard.

## Cores da marca

| Nome | Hex | Uso |
|------|-----|-----|
| Primária | `#2563EB` | botões, links, destaques, dia selecionado |
| Secundária | `#7C3AED` | acentos, avatar, categoria Reuniões |
| Verde | `#10B981` | confirmações, sucesso |
| Vermelho | `#EF4444` | cancelamentos, exclusão, alertas |
| Amarelo/Âmbar | `#F59E0B` | avisos, horários livres |

## Fundo e superfícies

| Token | Tema claro | Tema escuro |
|-------|-----------|------------|
| Fundo da página | `#F8FAFC` | `#0F172A` |
| Superfície (cards) | `#FFFFFF` | `#1E293B` |
| Superfície suave | `#F1F5F9` | `#172033` |
| Borda | `#E2E8F0` | `#334155` |
| Texto principal | `#0F172A` | `#F1F5F9` |
| Texto secundário | `#64748B` | `#94A3B8` |

## Cores das categorias

| Categoria | Cor |
|-----------|-----|
| Trabalho | `#2563EB` |
| Reuniões | `#7C3AED` |
| Saúde | `#10B981` |
| Estudos | `#F59E0B` |
| Outros | `#64748B` |

> Cada usuário pode criar novas categorias com cores próprias — estas são os padrões.

## Tipografia

- **Fonte:** Inter (fallback: system-ui / SF Pro / Roboto)
- Título de página: 18px, peso 700
- Título de seção: 14px, peso 600
- Número de destaque (cards): 24px, peso 700
- Texto padrão: 14px, peso 400
- Texto secundário / legenda: 12px, peso 400

## Espaçamento

Grid base de **8px**. Use múltiplos: 4, 8, 12, 16, 24, 32.
Espaçamento generoso entre seções (16–24px) para o visual respirar.

## Bordas arredondadas (radius)

| Elemento | Radius |
|----------|--------|
| Cards e painéis | 16px |
| Botões e inputs | 12px |
| Badges e pílulas | cheio (999px) |

## Sombras

- Card (claro): `0 1px 3px rgba(15,23,42,.06), 0 1px 2px rgba(15,23,42,.04)`
- Card (escuro): `0 1px 3px rgba(0,0,0,.35), 0 1px 2px rgba(0,0,0,.25)`

Sombras suaves — nada pesado. A elevação vem de sombra leve + borda fina.

## Status dos eventos

| Status | Cor | Rótulo |
|--------|-----|--------|
| Confirmado | verde `#10B981` | "Confirmado" |
| Em andamento | azul `#2563EB` | "Em andamento" |
| Cancelado | vermelho `#EF4444` | "Cancelado" |

## Estados dos componentes

Todo componente interativo deve prever:

- **Normal** — estado padrão
- **Hover** — fundo suave ao passar o mouse
- **Focus** — anel de foco visível (acessibilidade / teclado)
- **Disabled** — opacidade reduzida, sem interação
- **Loading** — skeleton ou spinner enquanto carrega
- **Empty** — mensagem que convida à ação quando não há dados
- **Error** — mensagem clara do que deu errado e como resolver

## Animações

- Transições suaves (150–200ms) em hover, troca de tema e abertura de painéis
- Framer Motion para entradas de listas e modais
- Respeitar `prefers-reduced-motion` (reduzir animação para quem prefere)
