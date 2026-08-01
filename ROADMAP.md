# Roadmap — como vamos construir o AgendaPro

A regra de ouro para não se perder: **uma fase por vez.** Só passe para a próxima
quando a atual estiver funcionando. Cada fase entrega algo que você consegue ver e testar.

---

## Fase 0 — Preparar o computador e criar o projeto
Deixar sua máquina pronta e ter o projeto rodando (uma tela em branco já conta como vitória).

- [ ] Instalar o Node.js
- [ ] Instalar o Claude Code
- [ ] Criar o projeto Next.js + TypeScript + Tailwind
- [ ] Rodar `npm run dev` e ver o app abrir no navegador

## Fase 1 — Fundação visual (Design System)
Colocar as cores, fontes e componentes básicos no lugar. Sem lógica ainda, só o visual.

- [ ] Configurar cores, fontes (Inter) e tema claro/escuro
- [ ] Criar componentes base: Botão, Card, Input, Badge
- [ ] Montar o layout: sidebar + topbar + área de conteúdo

## Fase 2 — Autenticação (login)
Permitir que o usuário crie conta e entre.

- [ ] Configurar o Supabase Auth no projeto
- [ ] Tela de cadastro e de login (e-mail/senha)
- [ ] Proteger as páginas internas (só entra quem está logado)

## Fase 3 — Banco de dados + Compromissos (CRUD)
CRUD = Criar, Ler, Atualizar e Deletar. O coração do sistema.

- [ ] Conectar ao banco Supabase (PostgreSQL) com Prisma
- [ ] Criar as tabelas (ver `DATABASE.md`)
- [ ] Criar, editar, excluir e listar compromissos
- [ ] Criar e gerenciar categorias com cor

## Fase 4 — Calendário
Mostrar os compromissos num calendário de verdade.

- [ ] Visualizações: mês, semana, dia e agenda (lista)
- [ ] Cores por categoria
- [ ] Arrastar e redimensionar eventos
- [ ] Eventos recorrentes e de dia inteiro

## Fase 5 — Dashboard com dados reais
Trocar os dados de exemplo do protótipo por dados do banco.

- [ ] Cards de estatística (eventos hoje, da semana, próximo, horários livres)
- [ ] Próximos compromissos e compromissos de hoje
- [ ] Tarefas pendentes
- [ ] Gráfico de estatísticas da semana

## Fase 6 — Busca, filtros e notificações
- [ ] Busca por nome, categoria, data, participante, local
- [ ] Filtros (data, categoria, prioridade, status)
- [ ] Lembretes (5 min, 10 min, 30 min, 1h, 1 dia antes)

## Fase 7 — Relatórios
- [ ] Horas ocupadas x livres
- [ ] Eventos por categoria
- [ ] Produtividade semanal e mensal

## Fase 8 — Mobile e PWA
- [ ] Layout mobile (navegação inferior, botão "+" flutuante, cards)
- [ ] Gestos (swipe para excluir)
- [ ] PWA (instalar como app, funcionar offline)

## Fase 9 — Integrações (opcional, mais pra frente)
- [ ] Google Calendar, Outlook, Apple Calendar
- [ ] Zoom, Google Meet, Teams

## Fase 10 — Publicar (deploy)
Colocar o app no ar para acessar de qualquer lugar.

- [ ] Subir o código para o GitHub
- [ ] Conectar o repositório ao Hostinger (hospedagem Node.js) ou à Vercel
- [ ] Configurar as variáveis de ambiente (conexão do Supabase)
- [ ] Publicar e testar no domínio. Detalhes em `DEPLOY.md`

---

### Dica de iniciante
Não tente pular direto pra Fase 4 ou 9. As fases foram ordenadas de propósito: cada uma
usa o que foi construído na anterior. Fazer fora de ordem costuma gerar retrabalho e frustração.
