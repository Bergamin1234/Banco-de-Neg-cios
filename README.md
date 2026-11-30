# Banco de Negócios — Diretório Empresarial, Banners e Banco de Currículos

Aplicação web SaaS/Marketplace institucional desenvolvida em **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **Shadcn/UI**, **PostgreSQL** e **Prisma ORM** para fomentar relacionamentos comerciais entre Irmãos (Maçons), monetizar assinaturas recorrentes e banners promocionais, e oferecer gratuitamente um banco de currículos e vagas para **Maçons, Ordem DeMolay, Filhas de Jó (FDJ) e Comunidade em Geral**.

---

## Principais Funcionalidades

### 1. Diretório Empresarial & Planos de Assinatura
- **Planos Configuráveis:**
  - **Plano Mensal:** `R$ 20,00 / mês`
  - **Plano Anual:** `R$ 200,00 / ano` (economia de R$ 40,00 — equivalente a 2 meses grátis)
- **Ciclo de Vida Automatizado:** Status `PENDENTE_PAGAMENTO`, `EM_ANALISE`, `ATIVO`, `EXPIRADO` e `SUSPENSO`. Caso a assinatura vença, aplica prazo de carência configurável (padrão: `5 dias`) antes de bloquear a exibição pública, preservando todos os dados salvos para fácil reativação.
- **Página Pública Completa:** Galeria de fotos, descrição, serviços, endereço com link para Google Maps, horário de funcionamento, vagas abertas da empresa, meta tags Open Graph dinâmicas (`/api/og`) e tracking em tempo real de visualizações e cliques.

### 2. Mídia Paga Extra — Banners Promocionais
- Contratação avulsa com preço mensal editável no Painel Admin em 3 formatos:
  - `HERO_CAROUSEL` — Carrossel principal no topo da Home
  - `MEIO_PAGINA` — Banner horizontal intermediário
  - `DESTAQUE_CATEGORIA` — Banner segmentado ao filtrar categoria no diretório
- Contabilização automática de **visualizações, cliques e CTR (%)**.

### 3. Banco de Currículos e Mural de Vagas (100% Gratuito)
- **Currículos com Selo de Vínculo Obrigatório:**
  - `MACOM` — Irmão / Maçom (`#0F2544`)
  - `DEMOLAY` — Ordem DeMolay (`#8B1E24`)
  - `FDJ` — Filhas de Jó (`#5B2C6F`)
  - `COMUNIDADE` — Comunidade em Geral (`#0F766E`)
- **Upload de PDF & Conformidade LGPD:** Aceite obrigatório de consentimento, botão de **ocultar/exibir currículo** instantaneamente e opção de **exclusão definitiva de conta e dados**.
- **Mural de Vagas Gratuito:** Filtros por área, modalidade (`Presencial`, `Híbrido`, `100% Remoto`), cidade/UF e candidatura rápida pela plataforma ou via WhatsApp/e-mail.

### 4. Integração Nativa com WhatsApp & Instagram
- **Botão de WhatsApp Inteligente:** Gera link `https://wa.me/55...` com mensagem contextual personalizada.
- **Gerador de Cards Sociais (`HTML5 Canvas`):** Exportação em alta definição nos formatos **Feed Instagram (`1080x1080`)** e **Stories / Status WhatsApp (`1080x1920`)**, disponível tanto no Painel do Anunciante quanto no Painel Administrativo, com legenda pronta para copiar.
- **SEO Social (Open Graph):** Prévia visual rica automática ao compartilhar empresas ou vagas em grupos de WhatsApp.

### 5. Pagamentos Desacoplados (`src/lib/payments/`)
- Interface `PaymentProvider` com drivers prontos para:
  - **Mock PIX (`PAYMENT_PROVIDER="MOCK"`):** Gera QR Code PIX + Copia e Cola e permite aprovar pagamentos com **1 clique** em ambiente de desenvolvimento/homologação.
  - **Asaas (`PAYMENT_PROVIDER="ASAAS"`):** Integração via API v3 + validação de token no webhook (`/api/webhooks/payments`).
  - **Mercado Pago (`PAYMENT_PROVIDER="MERCADOPAGO"`):** Integração PIX API v1 + webhook autenticado.

---

## Como Executar Localmente

### Pré-requisitos
- **Node.js 20+** e **npm**
- **Docker** (opcional — caso não tenha Docker instalado, o projeto inclui PostgreSQL embarcado via `npm run db:local`)

### Passo a Passo

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Configure as variáveis de ambiente:**
   ```bash
   cp .env.example .env
   ```

3. **Inicie o banco de dados PostgreSQL:**
   - **Opção A — Com Docker:**
     ```bash
     npm run db:docker
     ```
   - **Opção B — Sem Docker (PostgreSQL local embarcado):**
     ```bash
     npm run db:local
     ```

4. **Execute as migrations e popule os dados de demonstração (Seed):**
   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```

5. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```
   Acesse [http://localhost:3000](http://localhost:3000).

---

## Credenciais de Teste (Criadas pelo Seed)

Todas as contas de demonstração utilizam a senha **`Senha@123`** (também disponíveis para preenchimento com 1 clique na tela `/entrar`):

| Perfil | E-mail | Descrição |
| :--- | :--- | :--- |
| **Administrador** | `admin@bancodenegocios.com.br` | Acesso completo a `/admin`, KPIs, aprovação, preços e CSV |
| **Empresa (Anual)** | `comercial@hiramtech.com.br` | Hiram Tech — Anúncio ativo, banners e vagas |
| **Empresa (Mensal)** | `diretoria@valecontabil.com.br` | Vale Contabilidade — Anúncio ativo |
| **Empresa (Em Análise)** | `bistro@dompedrogastronomia.com.br` | Dom Pedro Gastronomia — Para testar moderação no Admin |
| **Candidato (Maçom)** | `carlos.macom@email.com` | Currículo público com PDF (`MACOM`) |
| **Candidato (DeMolay)** | `lucas.demolay@email.com` | Currículo público com PDF (`DEMOLAY`) |
| **Candidato (FDJ)** | `mariana.fdj@email.com` | Currículo público com PDF (`FDJ`) |
| **Candidato (Comunidade)** | `rafael.comunidade@email.com` | Currículo público com PDF (`COMUNIDADE`) |

---

## Deploy em Produção (Vercel / VPS / Docker)

1. Provisione um banco PostgreSQL gerenciado (Neon, Supabase, Railway ou VPS Docker) e defina `DATABASE_URL`.
2. Gere uma chave segura para `AUTH_SECRET` (`npx auth secret`) e configure `NEXT_PUBLIC_APP_URL` com o domínio oficial.
3. Para pagamentos reais em produção, defina `PAYMENT_PROVIDER="ASAAS"` (com `ASAAS_API_KEY` e `ASAAS_WEBHOOK_TOKEN`) ou `PAYMENT_PROVIDER="MERCADOPAGO"`, apontando o webhook do provedor para:
   `https://seu-dominio.com.br/api/webhooks/payments`
4. Para armazenamento externo de uploads em ambientes serverless (Vercel), defina `STORAGE_PROVIDER="S3"` com as credenciais compatíveis com S3 / Cloudflare R2.
5. No pipeline de build/deploy, execute:
   ```bash
   npx prisma migrate deploy
   npm run build
   npm run start
   ```
