# Banco de dados

Modelo de dados do AgendaPro. Isto vira o arquivo `prisma/schema.prisma`.

> **Onde os dados ficam:** usamos o **Supabase**, que é um banco **PostgreSQL pronto na nuvem**.
> Você não precisa instalar Postgres no seu PC — o Prisma se conecta direto ao Supabase.

> **Login (autenticação):** quem cuida de senha e login é o **Supabase Auth**, não o nosso banco.
> Por isso a tabela `User` **não guarda senha** — ela guarda só o perfil do usuário, ligado
> ao usuário que o Supabase criou no login.

---

## Como conectar ao Supabase (resumo)

1. No painel do Supabase, vá em **Project Settings → Database → Connection string**.
2. Copie as duas conexões que o Prisma usa:
   - **Pooled** (porta 6543) → vira a variável `DATABASE_URL` (usada pelo app no dia a dia).
   - **Direct** (porta 5432) → vira a variável `DIRECT_URL` (usada quando o Prisma cria as tabelas).
3. Cole as duas no arquivo `.env` do projeto. Nunca suba o `.env` para o GitHub.

O Claude Code te ajuda a colar tudo no lugar certo na Fase 3.

---

## Tabelas e relacionamentos

```
User (perfil do usuário) ── ligado ao login do Supabase Auth
 ├─ tem muitas ──► Category (categoria)
 └─ tem muitos ──► Event (compromisso)

Event (compromisso)
 ├─ pertence a ──► User
 ├─ pertence a ──► Category
 ├─ tem muitos ──► Participant (participante)
 └─ tem muitas ──► Notification (notificação)
```

## User — perfil do usuário
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | UUID | mesmo id que o Supabase Auth dá ao usuário no login |
| name | String | nome |
| email | String (único) | e-mail |
| phone | String? | telefone (opcional) |
| photo | String? | URL da foto (opcional) |
| language | String | idioma (padrão: pt-BR) |
| theme | String | tema (light / dark) |
| timezone | String | fuso horário |
| createdAt | DateTime | criado em |
| updatedAt | DateTime | atualizado em |

> Não há campo de senha aqui — o Supabase Auth cuida disso com segurança.

## Category — categoria
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | String | identificador único |
| name | String | nome (Trabalho, Saúde...) |
| color | String | cor em hex (#2563EB) |
| icon | String? | ícone (opcional) |
| userId | UUID | dono da categoria |

## Event — compromisso
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | String | identificador único |
| title | String | título |
| description | String? | descrição |
| location | String? | local |
| start | DateTime | início |
| end | DateTime | fim |
| status | Enum | CONFIRMED / IN_PROGRESS / CANCELLED |
| priority | Enum | LOW / MEDIUM / HIGH |
| color | String? | cor do evento |
| recurrence | Enum | NONE / DAILY / WEEKLY / MONTHLY / YEARLY |
| categoryId | String | categoria |
| userId | UUID | dono do evento |

## Participant — participante
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | String | identificador único |
| eventId | String | evento |
| userId | UUID? | usuário (se for da plataforma) |
| email | String | e-mail do convidado |
| status | Enum | PENDING / ACCEPTED / DECLINED |

## Task — tarefa pendente (adicionada na Fase 5, para o widget de tarefas do dashboard)
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | String | identificador único |
| title | String | título da tarefa |
| dueDate | DateTime? | prazo (opcional) |
| done | Boolean | concluída? (padrão: false) |
| userId | UUID | dono da tarefa |

## Notification — notificação
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | String | identificador único |
| eventId | String | evento relacionado |
| type | Enum | PUSH / EMAIL / SOUND |
| sendAt | DateTime | quando enviar |
| sent | Boolean | já foi enviada? |

---

## Esboço do schema.prisma

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")   // conexão pooled do Supabase (porta 6543)
  directUrl = env("DIRECT_URL")     // conexão direta do Supabase (porta 5432), p/ migrations
}

model User {
  id         String     @id @db.Uuid        // id vindo do Supabase Auth
  name       String
  email      String     @unique
  phone      String?
  photo      String?
  language   String     @default("pt-BR")
  theme      String     @default("light")
  timezone   String     @default("America/Sao_Paulo")
  categories Category[]
  events     Event[]
  createdAt  DateTime   @default(now())
  updatedAt  DateTime   @updatedAt
}

model Category {
  id     String  @id @default(cuid())
  name   String
  color  String
  icon   String?
  user   User    @relation(fields: [userId], references: [id])
  userId String  @db.Uuid
  events Event[]
}

model Event {
  id            String         @id @default(cuid())
  title         String
  description   String?
  location      String?
  start         DateTime
  end           DateTime
  status        EventStatus    @default(CONFIRMED)
  priority      Priority       @default(MEDIUM)
  color         String?
  recurrence    Recurrence     @default(NONE)
  category      Category       @relation(fields: [categoryId], references: [id])
  categoryId    String
  user          User           @relation(fields: [userId], references: [id])
  userId        String         @db.Uuid
  participants  Participant[]
  notifications Notification[]
}

model Participant {
  id      String            @id @default(cuid())
  event   Event             @relation(fields: [eventId], references: [id])
  eventId String
  userId  String?           @db.Uuid
  email   String
  status  ParticipantStatus @default(PENDING)
}

model Notification {
  id      String           @id @default(cuid())
  event   Event            @relation(fields: [eventId], references: [id])
  eventId String
  type    NotificationType
  sendAt  DateTime
  sent    Boolean          @default(false)
}

enum EventStatus { CONFIRMED IN_PROGRESS CANCELLED }
enum Priority { LOW MEDIUM HIGH }
enum Recurrence { NONE DAILY WEEKLY MONTHLY YEARLY }
enum ParticipantStatus { PENDING ACCEPTED DECLINED }
enum NotificationType { PUSH EMAIL SOUND }
```
