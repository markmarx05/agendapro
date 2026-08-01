# Arquitetura

Como o projeto é organizado e como as peças conversam entre si.

## Estrutura de pastas

```
agendapro/
├─ prisma/
│  └─ schema.prisma        # definição das tabelas do banco
├─ public/                 # imagens, ícones, manifest do PWA
├─ src/
│  ├─ app/                 # páginas e rotas (Next.js App Router)
│  │  ├─ (auth)/           # login, cadastro
│  │  ├─ dashboard/        # página do dashboard
│  │  ├─ calendario/       # página do calendário
│  │  └─ api/              # rotas da API (backend)
│  ├─ components/          # componentes reutilizáveis (Button, Card, Modal...)
│  ├─ components/ui/        # componentes base do design system
│  ├─ layouts/             # estruturas de página (sidebar + topbar)
│  ├─ hooks/               # funções reutilizáveis de lógica (useEvents, useTheme...)
│  ├─ services/            # comunicação com a API
│  ├─ lib/                 # utilitários (prisma client, auth, datas)
│  ├─ types/               # tipos TypeScript compartilhados
│  ├─ contexts/            # estado global (tema, usuário logado)
│  └─ styles/              # estilos globais e tokens
├─ .env                    # segredos e variáveis (senha do banco, chave JWT)
└─ package.json            # dependências do projeto
```

## Como os dados fluem

```
Usuário (navegador)
      │  clica / digita
      ▼
Componente React  ──►  service  ──►  Rota da API (/api/...)
                                          │
                                          ▼
                                      Prisma  ──►  PostgreSQL
                                          │
                          resposta (JSON) ◄┘
      ▲                                   │
      └───────────  a tela atualiza  ◄────┘
```

Em palavras: o usuário interage com a tela → o componente chama um "service" →
o service chama uma rota da API → a rota usa o Prisma para ler/gravar no banco →
o resultado volta em JSON → a tela se atualiza.

## Autenticação (via Supabase Auth)

1. Usuário faz login com e-mail e senha → o **Supabase Auth** valida e cria a sessão.
2. O Supabase guarda a senha com segurança (nós nunca vemos nem guardamos a senha).
3. O token de acesso e a renovação são gerenciados automaticamente pelo Supabase.
4. As páginas e rotas protegidas checam a sessão do Supabase para saber quem está logado.
5. Guardamos só o **perfil** do usuário (nome, foto, tema) na tabela `User`, ligado ao id do login.

O cliente do Supabase fica em `lib/` (ex.: `lib/supabase.ts`) e é usado tanto no frontend
quanto nas rotas da API.

## Onde fica o Design System

Os tokens (cores, fontes, espaçamentos) ficam centralizados em `styles/` e nos componentes
base de `components/ui/`. Todo o resto do app usa esses componentes — assim o visual fica
consistente e o tema claro/escuro funciona em tudo de uma vez. Detalhes em `DESIGN-SYSTEM.md`.

## Decisões técnicas (e o porquê)

- **Next.js App Router**: junta frontend e backend (rotas de API) no mesmo projeto — mais simples para começar.
- **Prisma**: escrever consultas ao banco em TypeScript, com segurança de tipos, em vez de SQL cru.
- **PostgreSQL**: banco relacional robusto e gratuito, ideal para dados conectados (eventos, categorias, participantes).
- **Tailwind**: estilização rápida e consistente, sem escrever CSS separado para cada componente.
- **Supabase**: fornece o banco PostgreSQL na nuvem + o sistema de login pronto — menos coisa pra montar do zero.
- **Deploy**: Hostinger (hospedagem Node.js) ou Vercel. Detalhes em `DEPLOY.md`.
