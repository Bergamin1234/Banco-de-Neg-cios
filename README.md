# Banco de Negócios

Plataforma institucional SaaS/Marketplace voltada ao fortalecimento de negócios entre Irmãos (Maçons), divulgação de banners promocionais e banco gratuito de currículos e vagas para Maçons, Ordem DeMolay, Filhas de Jó (FDJ) e Comunidade em Geral.

## Stack Tecnológica
- **Next.js 15 (App Router)** + **TypeScript**
- **Tailwind CSS v4** + **Shadcn/UI** + **Lucide Icons**
- **PostgreSQL 16** + **Prisma ORM**
- **Auth.js (NextAuth v5)** com RBAC (`ADMIN`, `EMPRESA`, `CANDIDATO`)
- **Pagamentos:** Asaas / Mercado Pago + Mock PIX instantâneo para dev/homologação
- **Gerador de Artes:** Exportação 1080x1080 (Feed) e 1080x1920 (Stories/Status WhatsApp)

## Como executar localmente

1. Copie `.env.example` para `.env`:
   ```bash
   cp .env.example .env
   ```
2. Suba o banco PostgreSQL (via Docker ou modo embarcado sem Docker):
   ```bash
   # Com Docker:
   npm run db:docker
   # Ou sem Docker (PostgreSQL embarcado):
   npm run db:local
   ```
3. Rode as migrations e o seed inicial:
   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```
4. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
