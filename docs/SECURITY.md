## 🔐 Segurança

Resumo dos controles ativos — detalhes de exploração não são
documentados aqui de propósito.

### Controles implementados

| Área | Medidas |
|---|---|
| Transporte e cabeçalhos | HSTS (só em HTTPS), CSP restritiva na API, `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, remoção do header `Server` |
| Sessão | JWT com `jti`/`type`/`iat`/`exp`, access token de 15 min em memória, refresh de 7 dias rotativo e revogável, cookie `HttpOnly`/`Secure`/`SameSite=Lax` |
| Senhas | Argon2id, mensagens de erro genéricas, sem enumeração de e-mail no login |
| Abuso | Rate limit por IP (slowapi) + lockout por conta com backoff exponencial |
| Superfície | `TrustedHost` com allowlist, CORS explícito (sem `*`), Swagger/OpenAPI desligados com `DEBUG=false`, `no-store` em `/auth` e `/payments` |
| Configuração | `SECRET_KEY` sem default funcional e validada no startup, `.env` fora do git, secrets de webhook com suporte a rotação |
| Pagamentos | Assinatura `x-signature` verificada (desligável só por env var), status consultado direto no MP, unicidade em `payments(provider, provider_payment_id)` |
| Integrações | Timeouts explícitos, tradução de erros do provedor (502/503/422) e TLS obrigatório no broker/backend do Celery |
| Dados | `/health` não expõe detalhes internos em produção, erros 500 genéricos, PDFs em bucket privado |

### Sessão e anti-abuso

- **Refresh token**: persistido com hash SHA-256, `jti`, `family_id` e `revoked`;
  rotacionado a cada `/auth/refresh`; replay de um token já revogado derruba a
  família (ADR-003). `logout` revoga o token apresentado; troca de senha revoga
  todos os tokens do usuário.
- **Cookie**: `papiro_refresh`, `HttpOnly` + `Secure` + `SameSite=Lax` +
  `Path=/api/v1/auth`; o access token fica apenas em memória no frontend.
- **Rate limit por IP** (`slowapi`): global `200/minute` e por rota — login e
  registro `10/minute`, refresh `30/minute`, newsletter `5/minute`, cotação de
  frete `30/minute`, webhook `120/minute` (ADR-004).
- **Lockout por conta**: chave do e-mail normalizada em SHA-256 (não guarda o
  e-mail no Redis), bloqueio após 5 falhas com backoff exponencial até 30 min,
  contador zerado em login bem-sucedido.

### Como foi verificado

- **Testes dedicados**: `test_login_lockout`, `test_http_health` (não vaza
  detalhes com `DEBUG=false`), `test_transactions`, `test_indexes`.
- **CI em modo produção**: o job de backend roda com `DEBUG=false`; o job E2E
  valida o fluxo de token em memória + cookie `httpOnly`.
- **Teste manual** dos headers de segurança e do bloqueio de `Host` inválido
  (`TrustedHostMiddleware` → `400`).

### Limites conhecidos

- O rate limit em `memory://` é por processo: com vários workers é preciso
  Redis (`RATE_LIMIT_STORAGE_URI`).
- O lockout de login é **fail-open** por desenho: sem Redis, não bloqueia.
- `VALIDATE_WEBHOOK_SIGNATURE=false` é aceitável **apenas** na demo (ver
  [ADR-002](#adr-002--validação-de-assinatura-do-webhook)).

### Reportar vulnerabilidades

Não abra issue pública para falhas de segurança. Envie um relatório privado ao
mantenedor (ou use *Security Advisories* do GitHub) com passos de reprodução e
impacto. Este é um projeto de portfólio: não deve ser usado com pagamentos
reais enquanto `VALIDATE_WEBHOOK_SIGNATURE=false`.

---

