# Deploy (publicar o app)

Isto é a **última fase** — só fazemos quando o AgendaPro já estiver funcionando no seu PC.
Não precisa se preocupar com isso agora.

## Onde o app vai morar

O AgendaPro usa recursos de servidor (rotas de API + banco), então precisa de uma hospedagem
que rode **Node.js** — hospedagem "estática" comum não serve. Duas boas opções:

### Opção A — Hostinger (hospedagem Node.js)
Disponível nos planos **Business** e **Cloud**. O deploy é feito pelo GitHub, com build automático.

Passos gerais:
1. Suba o projeto para um repositório no **GitHub**.
2. No **hPanel** do Hostinger: **Websites → Add Website → Node.js Apps → Import Git Repository**.
3. Autorize o acesso ao GitHub e escolha o repositório.
4. Confira as configurações de build detectadas automaticamente.
5. Adicione as **variáveis de ambiente** (abaixo) nas configurações do app.
6. Clique em **Deploy**.

> Se o seu plano for o **compartilhado básico** (sem Node.js), ele só hospeda site estático —
> o que não serve para este projeto. Nesse caso, use a Vercel ou faça upgrade do plano.

### Opção B — Vercel (alternativa gratuita)
Feita pelos criadores do Next.js, com plano gratuito e configuração quase automática.
Basta conectar o repositório do GitHub, adicionar as variáveis de ambiente e publicar.

## Variáveis de ambiente (as mesmas do `.env` local)

Configure estas na hospedagem escolhida — **nunca** suba o arquivo `.env` para o GitHub:

```
DATABASE_URL=...            # conexão pooled do Supabase (porta 6543)
DIRECT_URL=...              # conexão direta do Supabase (porta 5432)
NEXT_PUBLIC_SUPABASE_URL=...       # URL do projeto Supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=...  # chave pública (anon) do Supabase
```

As duas primeiras vêm de **Supabase → Project Settings → Database**.
As duas de baixo vêm de **Supabase → Project Settings → API**.

## Regra de ouro
O código de produção deve ler tudo de variáveis de ambiente. Segredos (senhas, chaves)
nunca ficam escritos dentro do código nem vão para o GitHub.
