# AgendaPro

Sistema de agenda e gerenciamento de compromissos, com visual premium, tema claro/escuro
e experiência responsiva (desktop + mobile). Inspirado em Notion, Google Calendar e Linear.

> **Status:** planejamento / início do desenvolvimento
> **Público:** uso pessoal e profissional (gestão de compromissos, tarefas e produtividade)

---

## O que é

Um app web onde o usuário organiza compromissos em um calendário (dia / semana / mês / agenda),
categoriza eventos por cor, recebe lembretes, acompanha tarefas e vê estatísticas de produtividade.
Feito para funcionar bem tanto no computador quanto no celular (web responsivo + PWA).

## Funcionalidades principais

- **Dashboard** com saudação, próximos compromissos, calendário compacto, tarefas e estatísticas
- **Calendário** em 4 modos: dia, semana, mês e agenda (lista)
- **Compromissos** com título, descrição, local, categoria, prioridade, status, participantes e cor
- **Categorias** personalizadas com cor própria (Trabalho, Reuniões, Saúde, Estudos, etc.)
- **Notificações** e lembretes (push, e-mail, som)
- **Busca e filtros** por nome, categoria, data, participante e local
- **Relatórios** com gráficos de horas ocupadas/livres, eventos por categoria e produtividade
- **Perfil e configurações** (tema, idioma, fuso horário, formato de data/hora)
- **Mobile**: navegação inferior, botão flutuante "+", cards, gestos

## Stack (tecnologias)

| Área | Ferramenta |
|------|-----------|
| Framework | Next.js + React + TypeScript |
| Estilo | Tailwind CSS |
| Animações | Framer Motion |
| Ícones | Lucide React |
| Gráficos | Recharts |
| Banco de dados | PostgreSQL (via Supabase) |
| ORM (acesso ao banco) | Prisma |
| Autenticação | Supabase Auth |
| Hospedagem | Hostinger (Node.js) ou Vercel |
| Formulários | React Hook Form + Zod |

> Observação para iniciante: começamos com o mínimo dessa lista. Ferramentas mais avançadas
> (gerenciamento de estado, cache, integrações externas) entram só quando forem necessárias.
> Veja a ordem em `ROADMAP.md`.

## Como rodar (visão geral)

Estes comandos serão executados na **Fase 0** do roadmap. Não precisa rodar nada agora.

```bash
# 1. Criar o projeto Next.js
npx create-next-app@latest agendapro

# 2. Entrar na pasta e instalar dependências
cd agendapro
npm install

# 3. Rodar em modo desenvolvimento
npm run dev
```

Depois o app abre em `http://localhost:3000`.

## Documentação do projeto

| Arquivo | Para que serve |
|---------|----------------|
| `ROADMAP.md` | O plano de construção em fases (comece por aqui) |
| `ARCHITECTURE.md` | Estrutura de pastas e como as partes se conectam |
| `DATABASE.md` | Modelo de dados (tabelas) → vira o `schema.prisma` |
| `API.md` | Rotas da API REST (contrato de entrada/saída) |
| `DESIGN-SYSTEM.md` | Cores, tipografia, espaçamentos e componentes visuais |
