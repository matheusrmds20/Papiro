## 📦 Deploy

O passo a passo detalhado é mantido localmente em `backend/deploy.md`
(Render, plano free). Resumo:
1. **PostgreSQL no Supabase** (free) → crie o projeto e copie a *Connection String* (pooler, porta 6543) para `DATABASE_URL`.
2. **Web Service** (free) — Root Directory `backend`,
   Build `pip install .`, Start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
3. **(Opcional)** **Key Value (Redis)** + **Background Worker**
   (`celery -A app.main.celery worker --loglevel=info`) — só se quiser e-mail/PDF.
4. Defina `DEBUG=false`, `SECRET_KEY` forte, `CORS_ORIGINS`/`ALLOWED_HOSTS` com os
   domínios reais e `VALIDATE_WEBHOOK_SIGNATURE=false` apenas na demo (ADR-002).
   Com `DEBUG=false` a aplicação **não sobe** se a `SECRET_KEY` for fraca ou se
   `CORS_ORIGINS` contiver `*`.
5. **Pre-Deploy Command:** `alembic upgrade head`.
6. Health check: `/api/v1/health/` (a raiz `/` responde `204` em produção).
7. Configure o Mercado Pago com `notification_url` apontando para
   `https://<seu-web-service>.onrender.com/api/v1/payments/webhook/`.

> ℹ️ No plano free o Web Service da Render hiberna após ~15 min sem tráfego
> (cold start de ~1 min). O projeto Supabase free é pausado após ~7 dias de
> inatividade e volta com um clique no painel — suficiente para demonstração.

---

## 📄 Licença

Distribuído sob a licença **MIT**. Veja `pyproject.toml` (`license = { text = "MIT" }`).
