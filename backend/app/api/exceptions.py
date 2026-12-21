"""Handlers de exceção da API (adapter de entrega).

Este módulo é o único lugar que traduz erro de domínio em status HTTP.
A definição das exceções (sem HTTP, sem FastAPI) vive em ``app.domain.exceptions``;
o mapeamento domínio -> status vive em ``app.api.error_mapping``.
"""

import logging

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from slowapi.errors import RateLimitExceeded

from app.api.error_mapping import status as status_of
from app.domain import exceptions as d

logger = logging.getLogger(__name__)


def rate_limit_exceeded_handler(
    request: Request, exc: RateLimitExceeded
) -> JSONResponse:
    """Converte RateLimitExceeded (slowapi) em resposta 429 padronizada.

    Segue o mesmo contrato JSON das demais exceções e avisa o cliente quando
    pode tentar de novo via header ``Retry-After``.
    """
    logger.warning(
        "Rate limit excedido: %s (path=%s, ip=%s)",
        exc.detail,
        request.url.path,
        request.client.host if request.client else "?",
    )
    try:
        retry_after = str(max(1, int(exc.limit.limit.get_expiry())))
    except (AttributeError, TypeError, ValueError):
        retry_after = "60"
    return JSONResponse(
        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        content={
            "error": {
                "code": "RATE_LIMIT_EXCEEDED",
                "message": "Muitas requisições. Tente novamente em instantes.",
            }
        },
        headers={"Retry-After": retry_after},
    )


def register_exception_handlers(app: FastAPI) -> None:
    """Registra todos os handlers de exceção no app FastAPI."""

    app.add_exception_handler(RateLimitExceeded, rate_limit_exceeded_handler)

    @app.exception_handler(d.DomainException)
    async def domain_exception_handler(
        request: Request, exc: d.DomainException
    ) -> JSONResponse:
        """Converte uma exceção de domínio em resposta JSON padronizada."""
        status_code = status_of(exc)
        if status_code >= 500:
            logger.error(
                "Erro interno: %s - %s (path=%s)",
                exc.code,
                exc.message,
                request.url.path,
                exc_info=True,
            )
        else:
            logger.warning(
                "Erro %s: %s - %s (path=%s, user=%s)",
                status_code,
                exc.code,
                exc.message,
                request.url.path,
                getattr(request.state, "user_id", None),
            )
        headers = None
        retry_after = getattr(exc, "retry_after", None)
        if isinstance(retry_after, int) and retry_after > 0:
            headers = {"Retry-After": str(retry_after)}
        return JSONResponse(
            status_code=status_code,
            content={"error": {"code": exc.code, "message": exc.message}},
            headers=headers,
        )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        """Formata erros de validação do Pydantic em resposta padronizada."""
        errors = []
        for error in exc.errors():
            errors.append(
                {
                    "field": ".".join(str(part) for part in error["loc"] if part != "body"),
                    "message": error["msg"],
                    "type": error["type"],
                }
            )
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            content={
                "error": {
                    "code": "VALIDATION_ERROR",
                    "message": "Erro de validação dos dados enviados.",
                    "details": errors,
                }
            },
        )

    @app.exception_handler(Exception)
    async def generic_exception_handler(request: Request, exc: Exception) -> JSONResponse:
        """Handler genérico: loga e retorna 500 para erros inesperados.

        Em produção, NÃO expõe detalhes internos do erro.
        """
        logger.error(
            "Erro não tratado na rota %s: %s",
            request.url.path,
            str(exc),
            exc_info=True,
        )
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "error": {
                    "code": "INTERNAL_SERVER_ERROR",
                    "message": "Erro interno do servidor.",
                }
            },
        )
