## 🧭 Decisões técnicas

**ADR-001** e **ADR-002** registam decisões **arquiteturais**, com alternativas
descartadas. **ADR-003** e **ADR-004** registam decisões de **implementação de
segurança** no mesmo formato, para preservar o histórico dos trade-offs — os
detalhes de implementação estão em [Segurança](#-segurança).

### ADR-001 — Webhook de pagamento via threadpool (não Celery)

> Versão completa da decisão: `backend/README_WEBHOOK_DECISION.md`.
> `backend/README_WEBHOOK_DECISION.md`.

**Contexto.** O endpoint `POST /api/v1/payments/webhook` é chamado pelo Mercado
Pago quando um pagamento muda de status. Seu trabalho real (consultar o Mercado
Pago, atualizar o pedido, disparar e-mail/comprovante) depende do SDK **síncrono**
do Mercado Pago, que é **HTTP bloqueante**.

**Problema.** O handler é `async def`. Rodar uma chamada de rede síncrona nele
bloquearia o **event loop** — o que, num processo uvicorn single-worker, congela
**todos** os endpoints enquanto o Mercado Pago não responder.

**Decisão.** O webhook executa o processamento em uma **thread** via
`starlette.concurrency.run_in_threadpool`, em vez de enfileirar uma task no
Celery.

```python
await run_in_threadpool(
    get_payment_service(db).process_webhook,
    str(payment_id),
    topic or None,
)
```

**Por que thread (e não Celery) aqui?**
- Este deploy é **plano free** (Render) e **não fica 24/7** (projeto de
  portfólio). Cada worker/processo dedicado custa RAM e horas; o objetivo é
  **leveza e simplicidade** com um único serviço.
- O processamento do webhook é **curto** (a chamada ao MP tem timeout de 8s no
  gateway). `run_in_threadpool` tira o bloqueio do event loop sem adicionar
  infraestrutura (broker, worker).

**E o Celery?** Celery/Redis **continuam no projeto** e seguem usados para os
jobs **pesados/assíncronos** — envio de e-mail de confirmação
(`send_order_confirmation_email`) e geração do comprovante PDF
(`generate_order_receipt`). A decisão é **específica do webhook**, cujo custo
não justifica um worker dedicado. Se no futuro houver fila/volume altos, basta
trocar `run_in_threadpool` por uma task Celery com `process_webhook` isolada.

**Consequências:**
- ✅ API única, sem worker obrigatório para o fluxo de pagamento; menos RAM e
  menos infraestrutura no plano free.
- ✅ O webhook responde **401** para assinatura inválida e **503/500** quando
  a dependência falha, pedindo reenvio ao provedor; erros de negócio
  definitivos não são reenviados.
- ⚠️ A validação de assinatura está **implementada**; na demo ela é desligada por env var (ver ADR-002).
- ⚠️ Se o volume crescer, o caminho de migração é isolar `process_webhook` numa
  task Celery.

---

### ADR-002 — Validação de assinatura do webhook

> Implementação em `app/api/v1/payments.py`. O histórico da decisão original
> (quando a validação foi desligada) está em
> `backend/README_WEBHOOK_SIGNATURE_DECISION.md`.

**Contexto.** O Mercado Pago envia `x-signature` e `x-request-id`, e a assinatura
é calculada com o `data.id` e um secret da aplicação. A primeira versão do
projeto não validava a assinatura (decisão de portfólio) e a documentação dizia
que o validador “ainda existia, mas não era usado”.

**Decisão (estado atual).** A validação está **implementada e ligada por
omissão** (`VALIDATE_WEBHOOK_SIGNATURE=True` no código):

- tenta validar com `MERCADO_PAGO_WEBHOOK_SECRET` e com os secrets extras de
  `MERCADO_PAGO_WEBHOOK_SECRETS_EXTRA` (rotação sem downtime);
- assinatura inválida → **401**, sem processar nada;
- a rejeição é logada com motivo, `request_id` e idade do timestamp (ajuda a
  diagnosticar reenvios antigos da fila do MP).

**Exceção consciente da demo.** No ambiente de portfólio a variável fica
`VALIDATE_WEBHOOK_SIGNATURE=false` porque a assinatura não conferia no sandbox.
A rejeição é logada e o fluxo segue.

**Mitigação.** Mesmo com a validação desligada não é possível “aprovar
pagamento fake”: o webhook usa `data.id` apenas como gatilho e **consulta o
pagamento direto na API do Mercado Pago** (`gateway.get_payment`) para obter
status e valor reais. Um id forjado apenas provoca uma consulta a um pagamento
inexistente.

**Consequências:**
- ✅ Implementação pronta para produção; reativar é só configurar a env var.
- ⚠️ Com a validação desligada, um atacante pode forjar callbacks e consumir
  quota da API do MP, além de disparar processamento.
- ⚠️ Risco de esquecer a variável no deploy. O default do **código** é `true`
  (seguro); o `false` existe apenas no `.env.example` e no painel da demo.

**Como reativar:** corrigir o secret no painel do MP, definir
`VALIDATE_WEBHOOK_SIGNATURE=true`, garantir que o `notification_url` aponta para
`/api/v1/payments/webhook/` e validar com uma notificação real.

---

### ADR-003 — Refresh token rotativo e revogável

**Contexto.** JWT é *stateless*: sem estado no servidor um refresh token roubado
continua válido até expirar e o logout não invalida nada.

**Decisão.** Abrir mão do stateless **só** para o refresh token: cada token é
persistido (hash SHA-256) com `jti`, `family_id` e `revoked`, rotacionado a cada
`/auth/refresh`; reapresentar um token já revogado revoga a família inteira.
O access token continua stateless (15 min).

**Consequências:**
- ✅ Logout e troca de senha têm efeito real; roubo de refresh é detectável.
- ⚠️ Exige a migration `79e7e5c655ad_add_refresh_tokens` e limpeza de expirados.
- ⚠️ Duas abas em corrida podem derrubar a sessão (intencional).

---

### ADR-004 — Rate limit por IP + lockout por conta

**Contexto.** Rate limit por IP sozinho não trava credential stuffing
distribuído (um IP por tentativa), e ser agressivo por IP penaliza NAT/CGNAT.

**Decisão.** Duas camadas: limite por IP (`slowapi`) e lockout por conta com
backoff exponencial até 30 min. O lockout é **fail-open** — prioriza
disponibilidade sobre anti-abuso quando o Redis cai. Limites por rota e
variáveis estão em [Segurança](#-segurança) e no `.env.example`.

**Consequências:**
- ✅ Cobre ataque de um único IP e distribuído, sem confiar em `X-Forwarded-For`.
- ⚠️ Em `memory://` o limite é por processo: vários workers exigem Redis.
- ⚠️ Sem Redis o lockout não atua (decisão consciente).

---

