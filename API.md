# API REST

Rotas do backend. Todas as respostas são em JSON. Rotas protegidas exigem o token
no cabeçalho: `Authorization: Bearer <access_token>`.

## Autenticação (via Supabase Auth)

Não criamos rotas próprias de login. Quem cuida de cadastro, login e sessão é o
**Supabase Auth**, chamado direto pelo cliente Supabase no frontend. As rotas de dados
abaixo (eventos, categorias, etc.) apenas **verificam a sessão do Supabase** para saber
quem é o usuário logado.

Funções usadas (do cliente Supabase, não são rotas nossas):

- `supabase.auth.signUp({ email, password })` — criar conta
- `supabase.auth.signInWithPassword({ email, password })` — entrar
- `supabase.auth.signOut()` — sair
- `supabase.auth.getUser()` — dados do usuário logado

O Supabase gerencia o token de acesso e a renovação automática por baixo dos panos —
não precisamos implementar refresh token manualmente.

Ao criar a conta pela primeira vez, salvamos o perfil na tabela `User` (nome, foto, etc.),
usando o `id` que o Supabase gerou. Veja `DATABASE.md`.

---

## Compromissos

### GET /api/events  *(protegida)*
Lista os compromissos. Aceita filtros por query string:
`/api/events?from=2025-05-01&to=2025-05-31&category=<id>&status=CONFIRMED`

```json
// saída
[
  {
    "id": "...", "title": "Reunião de Projeto",
    "start": "2025-05-15T10:30:00Z", "end": "2025-05-15T11:30:00Z",
    "status": "IN_PROGRESS", "priority": "HIGH",
    "category": { "id": "...", "name": "Trabalho", "color": "#2563EB" }
  }
]
```

### POST /api/events  *(protegida)*
```json
// entrada
{
  "title": "Reunião de Projeto",
  "description": "Alinhar entregas",
  "location": "Sala de Reuniões 3",
  "start": "2025-05-15T10:30:00Z",
  "end": "2025-05-15T11:30:00Z",
  "categoryId": "...",
  "priority": "HIGH",
  "status": "CONFIRMED",
  "color": "#2563EB",
  "participants": ["ana@email.com"]
}
```

### PUT /api/events/:id  *(protegida)*
Atualiza um compromisso (mesmos campos do POST).

### DELETE /api/events/:id  *(protegida)*
Remove um compromisso.

---

## Categorias

### GET /api/categories  *(protegida)*
Lista as categorias do usuário.

### POST /api/categories  *(protegida)*
```json
{ "name": "Saúde", "color": "#10B981", "icon": "heart" }
```

### PUT /api/categories/:id  *(protegida)*
### DELETE /api/categories/:id  *(protegida)*

---

## Dashboard e Relatórios

### GET /api/dashboard  *(protegida)*
Retorna os números da tela inicial em uma só chamada. (Fase 5: os campos `weekStats`
e `tasks` foram adicionados além do que estava previsto originalmente, para alimentar
o gráfico da semana e a lista de tarefas do dashboard.)
```json
{
  "todayCount": 6,
  "weekCount": 18,
  "next": { "title": "Reunião de Projeto", "start": "2025-05-15T10:30:00Z" },
  "freeSlotsToday": 3,
  "upcoming": [ /* próximos compromissos (até 5) */ ],
  "today": [ /* compromissos de hoje */ ],
  "weekStats": {
    "totalHours": 35,
    "byCategory": [
      { "name": "Trabalho", "color": "#2563EB", "hours": 18, "pct": 51 }
    ]
  },
  "tasks": [ /* tarefas pendentes (até 10) */ ]
}
```

### GET /api/reports  *(protegida)*
Dados para os gráficos (horas ocupadas/livres, eventos por categoria, produtividade).
Aceita `?period=week` ou `?period=month` (padrão: `week`) e `?date=` (data de referência do período, padrão: hoje).

"Concluído" = compromisso cujo horário de término já passou e que não foi cancelado
(não existe um status "concluído" próprio — ver `status` em `DATABASE.md`).
"Produtividade" = concluídos ÷ (concluídos + cancelados) × 100, ou `null` se não houver
nenhum compromisso já resolvido no período.

```json
{
  "period": "week",
  "from": "2025-05-11T00:00:00.000Z",
  "to": "2025-05-18T00:00:00.000Z",
  "occupiedHours": 28.5,
  "freeHours": 55.5,
  "totalCapacityHours": 84,
  "completed": 12,
  "cancelled": 2,
  "productivity": 85.7,
  "byCategory": [
    { "name": "Trabalho", "color": "#2563EB", "count": 8, "hours": 18 }
  ]
}
```

---

## Tarefas

### POST /api/tasks  *(protegida)*
```json
// entrada
{ "title": "Enviar relatório mensal", "dueDate": "2025-05-20T00:00:00Z" }
```

### PATCH /api/tasks/:id  *(protegida)*
Marca como concluída (ou não).
```json
// entrada
{ "done": true }
```

### DELETE /api/tasks/:id  *(protegida)*

---

## Padrão de erros
```json
{ "error": "Mensagem clara do que aconteceu", "code": "VALIDATION_ERROR" }
```
Códigos de status usados: `200` ok, `201` criado, `400` dados inválidos,
`401` não autenticado, `403` sem permissão, `404` não encontrado, `500` erro do servidor.
