# 📚 Papiro — e-commerce completo para livrarias

Loja virtual ponta a ponta: catálogo, carrinho, cupons, frete real, pagamento online,
painel administrativo e comprovante em PDF. Construída do zero — da API FastAPI à SPA em
React, com CI e testes E2E.

🔗 **Loja ao vivo:** https://papiro.matheuslab.xyz
🎬 **Demo**

![demo](docs/demo.gif)

> Ambiente demonstrativo: pagamentos e fretes rodam em **sandbox** e os dados do catálogo
> são de exemplo. Não insira dados reais.

## O problema

Lojistas pequenos vendem por catálogo no WhatsApp e planilha: estoque desatualizado,
frete calculado na mão, pagamento por PIX combinado no chat. Pedido se perde e o lojista
gasta horas por semana.

## O que o sistema faz

- **Catálogo e busca** — paginação, categorias, destaques, mais vendidos e descontos
- **Carrinho persistente**, wishlist e histórico de pedidos
- **Checkout completo** — endereços, frete real (Melhor Envio) e cupons
- **Pagamento online** via Mercado Pago com páginas de retorno `success` / `failure` / `pending`
- **Comprovante em PDF** e e-mail de confirmação
- **Painel admin** — KPIs, pedidos, produtos, categorias, cupons, usuários e newsletter
- **Avaliações** de produtos com estrelas

## Decisões que importam

- **FastAPI + SQLAlchemy 2 + PostgreSQL** em camadas `API → Service → Repository → ORM`,
  para a regra de negócio não vazar para as rotas.
- **Refresh token rotativo** em cookie `HttpOnly`: access de 15 min em memória, refresh de
  7 dias revogável. Reuso de token já rotacionado revoga a **família inteira** (anti-replay).
- **Webhook de pagamento idempotente** com assinatura verificada — webhook repetido não
  gera pedido duplicado.
- **Rate limit por IP + lockout por conta** com backoff exponencial no Redis (`fail-open`).
- **Segurança em profundidade**: CSP, HSTS, `nosniff`, `X-Frame-Options`; Swagger desligado
  em produção; `SECRET_KEY` fraca **aborta o boot**.
- **CI em 3 jobs**: lint + testes do backend, lint + build do frontend, E2E Playwright com
  Postgres e Redis reais em Docker Compose.

## Stack

`FastAPI` · `SQLAlchemy 2` · `PostgreSQL 16` · `Redis` + `Celery` · `Mercado Pago` ·
`Melhor Envio` · `Supabase Storage` · `React 19` · `Vite` · `Tailwind v4` ·
`Playwright` · `GitHub Actions` · `Docker Compose`

## Rodar localmente

```bash
docker compose up -d                # Postgres + Redis
cp .env.example .env
cd backend && alembic upgrade head && uvicorn app.main:app --reload
cd ../web && npm install && npm run dev
```

## 📎 Documentação

[Arquitetura](docs/ARCHITECTURE.md) · [Segurança](docs/SECURITY.md) ·
[Decisões técnicas (ADRs)](docs/DECISIONS.md) · [Setup e testes](docs/SETUP.md) ·
[Deploy](docs/DEPLOY.md)

## Licença

MIT
