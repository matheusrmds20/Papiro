## 🚀 Como rodar

### Pré-requisitos
- **Python ≥ 3.11** · **Node.js ≥ 22** · **Docker** (para Postgres/Redis) · **Git**

### 1. Banco e Redis (Docker)

O `docker-compose.yml` sobe o Postgres (expondo a porta **5433** no host, para não
conflitar com um Postgres local) e o Redis (6379):

```bash
cd backend
cp .env.example .env        # edite os valores (ver abaixo)
docker compose up -d db redis
```

> ⚠️ Ajuste o `DATABASE_URL` do seu `.env` para o banco do compose:
> `postgresql+psycopg2://postgres:<senha>@localhost:5433/bookcommerce-db`
> (o `.env.example` aponta para `localhost:5432` por padrão).
> Os serviços `api` e `worker` também sobem pelo compose (`build: .`, usando o
> `backend/Dockerfile`) e herdam o `backend/.env`; nesse caso o `DATABASE_URL` é
> sobrescrito para apontar ao serviço `db` (porta interna 5432).
> O compose exige `POSTGRES_PASSWORD` definido no `.env` (não há default).

### 2. Backend

```bash
# a partir da raiz do repositório
python -m venv venv
source venv/Scripts/activate      # Windows (Git Bash)  |  Linux/macOS: source venv/bin/activate
pip install -e "./backend[dev]"   # ou: cd backend && pip install -e ".[dev]"

# migrations (rodar da RAIZ — ver nota acima)
python -m alembic upgrade head

# catálogo de demonstração (idempotente)
cd backend
python -m scripts.seed            # use --reset para recriar

# sobe a API (http://localhost:8000 · docs em /docs)
uvicorn app.main:app --reload
```

Para os jobs de e-mail/PDF, suba um worker Celery em outro terminal:

```bash
cd backend
celery -A app.main.celery worker --loglevel=info
```

### 3. Frontend

```bash
cd frontend/Papiro
npm ci
cp .env.example .env              # VITE_API_URL aponta para a API
npm run dev                       # http://localhost:5173
```

Variável principal:
```env
VITE_API_URL=http://localhost:8000/api/v1
```

### Variáveis de ambiente (principais)

Tabela resumida. A lista completa e comentada está em [`backend/.env.example`](backend/.env.example).

| Variável | Obrig. | Descrição |
|---|---|---|
| `DEBUG` | não (`false`) | Com `false` desliga `/docs`, `/redoc` e `/openapi.json` e mascara detalhes no `/health` |
| `DATABASE_URL` | sim | Conexão PostgreSQL (`postgresql+psycopg2://…`) |
| `SECRET_KEY` | sim | Assinatura dos JWT (≥ 32 chars, sem `change-me`); validada no startup em produção |
| `ALGORITHM` | não (`HS256`) | Algoritmo do JWT |
| `ACCESS_TOKEN_EXPIRE_MINUTES` / `REFRESH_TOKEN_EXPIRE_DAYS` | não (`15` / `7`) | TTL dos tokens |
| `COOKIE_SECURE` / `COOKIE_SAMESITE` / `COOKIE_DOMAIN` | não (`true` / `lax` / vazio) | Atributos do cookie de refresh |
| `FRONTEND_URL` / `BACKEND_URL` | sim | URLs usadas em CORS e nas `back_urls` do MP |
| `CORS_ORIGINS` | não | Lista JSON de origens; `*` aborta o startup em produção |
| `ALLOWED_HOSTS` | não | Hosts aceitos pelo `TrustedHostMiddleware` |
| `FORCE_HTTPS` | não (`false`) | Redireciona HTTP → HTTPS |
| `RATE_LIMIT_ENABLED` / `RATE_LIMIT_DEFAULT` / `RATE_LIMIT_STORAGE_URI` | não | Rate limit por IP (slowapi); com mais de um worker use Redis em vez de `memory://` |
| `RATE_LIMIT_HEADERS_ENABLED` / `RATE_LIMIT_TRUST_XFF` | não (`false`) | Headers `X-RateLimit-*`; confiar em `X-Forwarded-For` só atrás de proxy confiável |
| `LOGIN_LOCKOUT_ENABLED` / `LOGIN_LOCKOUT_MAX_FAILURES` / `LOGIN_LOCKOUT_REDIS_URL` | não | Lockout por conta com backoff; sem URL própria herda o `CELERY_BROKER_URL` |
| `MERCADO_PAGO_ACCESS_TOKEN` / `MERCADO_PAGO_WEBHOOK_SECRET` | sim | Credenciais Mercado Pago |
| `MERCADO_PAGO_WEBHOOK_SECRETS_EXTRA` | não | Secrets adicionais (vírgula) para rotação |
| `VALIDATE_WEBHOOK_SIGNATURE` | não (`true` no código) | `false` apenas na demo de portfólio — ver [ADR-002](#adr-002--validação-de-assinatura-do-webhook) |
| `MERCADO_PAGO_TIMEOUT` / `MELHOR_ENVIO_TIMEOUT` | não | Timeouts das integrações (segundos) |
| `MELHOR_ENVIO_API_TOKEN` / `MELHOR_ENVIO_ORIGIN_ZIP` / `MELHOR_ENVIO_SANDBOX` | não | Cotação de frete |
| `SMTP_*` | sim | Envio de e-mail de confirmação |
| `CELERY_BROKER_URL` / `CELERY_RESULT_BACKEND` | sim | Redis do worker (e fallback do lockout) |
| `SUPABASE_URL` / `SUPABASE_SERVICE_KEY` / `SUPABASE_STORAGE_BUCKET` | não | Storage privado dos PDFs; a `SERVICE_KEY` é `service_role` e só pode existir no backend |

---

## 🧪 Testes

### Backend (pytest)

```bash
cd backend
pytest                 # suíte padrão: sqlite em memória, sem serviços externos
pytest -m integration  # requer PostgreSQL real (ex.: bookcommerce_conc; ver docstring do teste)
```

- Os testes usam **SQLite em memória** e mocks — nenhum serviço externo é chamado.
- Organização: `http_tests/` (rotas), `service_tests/` (regras de negócio),
  `schemas_tests/` (validação Pydantic) e `integration_tests/` (concorrência com
  Postgres real, marcados com `@pytest.mark.integration`).
- Lint e tipos: `ruff check .`, `black .`, `mypy` (modo estrito).
- Testes de segurança e robustez: lockout (`test_login_lockout`), `/health` sem vazamento
  (`test_http_health`), transações (`test_transactions`) e índices (`test_indexes`).

### Frontend (Playwright E2E)

```bash
cd frontend/Papiro
npx playwright install --with-deps chromium
npm run e2e            # ou: npm run e2e:ui
```

O `playwright.config.js` sobe automaticamente o backend E2E (via
`backend/scripts/e2e_server.py`, apontando para o banco isolado
`bookcommerce-e2e`) e o dev server do Vite. Os specs cobrem home, catálogo,
registro/login, carrinho, wishlist, avaliações, endereço, cupom/checkout e
retorno de pagamento.

