# Agenda_WS — Frontend

Frontend completo do Agenda_WS: uma agenda online para pequenos profissionais (barbeiros,
cabeleireiras, manicures, esteticistas, tatuadores, massoterapeutas). Construído com
Next.js (App Router), TypeScript, React e Tailwind CSS v4, totalmente integrado à API do
backend Agenda_WS.

## Como rodar

Pré-requisitos: Node.js 20+ e o backend Agenda_WS rodando (veja o README do backend).

```bash
npm install
cp .env.example .env.local   # ajuste as URLs se necessário
npm run dev
```

Acesse http://localhost:3000.

Scripts disponíveis:

- `npm run dev` — servidor de desenvolvimento
- `npm run build` — build de produção
- `npm run start` — inicia o build de produção
- `npm run lint` — ESLint

## Variáveis de ambiente

Definidas em `.env.example` (copie para `.env.local`):

- `NEXT_PUBLIC_API_URL` — URL base da API do backend (ex: `http://localhost:3333`).
- `NEXT_PUBLIC_APP_URL` — URL pública deste frontend, usada para montar o link da página
  de agendamento exibido em Estabelecimento (ex: `https://minhaagenda.com`).

## Estrutura de pastas

```
src/
  app/                        rotas (App Router)
    page.tsx                  landing page (/)
    login/                    /login
    register/                 /register
    forgot-password/          /forgot-password
    onboarding/                /onboarding (fluxo de 5 passos)
    app/                       área logada (layout com sidebar/topbar/bottom nav)
      page.tsx                 dashboard (/app)
      agenda/                  /app/agenda
      clientes/                /app/clientes e /app/clientes/[id]
      servicos/                /app/servicos
      estabelecimento/         /app/estabelecimento
      financeiro/              /app/financeiro
      assistente/              /app/assistente
      plano/                   /app/plano
    agendar/[slug]/            página pública de agendamento
    assistente/[slug]/         widget público do assistente virtual
  components/
    ui/                        design system (Button, Input, Select, Dialog, Drawer,
                               Dropdown, Tooltip, Toast, Badge, Avatar, Card, Tabs,
                               Table, Calendar, DatePicker, TimePicker, Switch,
                               EmptyState, LoadingState, ErrorState, Skeleton,
                               ConfirmationDialog)
    layout/                    Sidebar, Topbar, MobileNav, MobileSidebarDrawer, nav-items
    agenda/                    NewAppointmentDialog
    auth/                      AuthCard
  lib/
    api/                       client HTTP + um módulo por recurso do backend
                               (auth, establishments, plans, services, customers,
                               businessHours, availability, appointments, financial,
                               dashboard, assistant, publicBooking)
    auth/                      AuthContext (useAuth), cookies de sessão
    plan.ts                    catálogo de planos e feature-gating (espelha o backend)
    utils.ts                   helpers (formatação de moeda, datas, etc.)
  types/api.ts                 tipos espelhando as entidades/enums do backend
  middleware.ts                proteção de rotas por cookie (UX only)
```

## Integração com o backend

Todas as telas estão conectadas a endpoints reais da API (nenhuma tela é apenas mockup):

- **Auth**: login, registro, refresh automático de token em qualquer 401, logout,
  esqueci minha senha.
- **Onboarding**: cria o estabelecimento, salva contato, configura horários de
  funcionamento e cadastra o primeiro serviço.
- **Dashboard**: `GET /api/dashboard/overview` — atendimentos do dia, clientes,
  cancelamentos, serviços mais procurados, financeiro (quando disponível no plano).
- **Agenda**: lista agendamentos por data, cria agendamentos (com busca real de horários
  disponíveis via `/api/availability`), confirma, cancela, conclui e marca não
  comparecimento.
- **Clientes**: CRUD completo + histórico (`/api/customers/:id/history`).
- **Serviços**: CRUD completo, com ativar/desativar.
- **Estabelecimento**: dados gerais, horários de funcionamento (`/api/business-hours`),
  identidade visual (cores, com preview ao vivo) e link da página pública.
- **Financeiro**: resumo do mês e lançamentos, com ação de marcar como pago
  (feature-gated pelo plano).
- **Assistente**: configuração de mensagens e opções habilitadas, com simulação de
  conversa ao vivo usando os mesmos endpoints públicos do assistente
  (feature-gated pelo plano).
- **Plano**: comparação dos 4 planos e troca de plano (`PATCH /api/establishments/me/plan`).
- **Página pública (`/agendar/[slug]`)**: fluxo completo de agendamento por um cliente
  final, sem autenticação, usando os endpoints `/public/establishments/:slug/*`.
- **Assistente público (`/assistente/[slug]`)**: chat funcional usando
  `/public/assistant/:slug/start` e `/message`.

A camada `lib/api` nunca expõe `establishmentId` vindo do frontend como fonte de verdade —
toda autorização e escopo de estabelecimento são resolvidos pelo backend a partir do token
JWT, conforme o modelo de segurança do backend.

## Testando localmente

1. Suba o backend (Postgres + API) conforme o README do backend.
2. Rode `npm run dev` aqui e acesse http://localhost:3000.
3. Crie uma conta em `/register`, complete o onboarding e explore o painel em `/app`.
4. Copie o link da página pública em Estabelecimento e teste um agendamento como cliente
   final em outra aba (ou navegador anônimo).
5. Para testar planos, troque de plano em `/app/plano` e veja o financeiro/assistente
   aparecerem ou desaparecerem do menu conforme o plano.

Verificação automatizada: `npm run build` valida TypeScript e faz a geração estática de
todas as rotas; `npm run lint` roda o ESLint.

## Próximas melhorias sugeridas

- Testes automatizados (unitários e end-to-end) para os fluxos críticos do frontend.
- Suporte a upload real de logo/imagem de capa do estabelecimento (hoje a identidade
  visual cobre apenas cores).
- Visualização de agenda em formato semanal/mensal (hoje o foco é o dia atual).
- Notificações push/e-mail para lembrete de agendamento.
- Internacionalização (hoje o produto é 100% em português).
- Modo escuro.
