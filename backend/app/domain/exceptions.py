class DomainException(Exception):
    def __init__(self, message: str, code: str ="DOMAIN_ERROR"):
        super().__init__(message)
        self.message = message
        self.code =code

# ---------------------------------------------------------------------------
# 400 - Bad Request
# ---------------------------------------------------------------------------

class BadRequestException(DomainException):
    """Requisição malformada. O cliente deve corrigir e tentar novamente."""

    def __init__(self, message: str, code: str = "BAD_REQUEST") -> None:
        super().__init__(message, code)


class InvalidCouponException(BadRequestException):
    """O cupom informado é inválido, expirado ou não aplicável."""

    def __init__(self, message: str = "Cupom inválido ou expirado.") -> None:
        super().__init__(message, code="INVALID_COUPON")


class ProductInactiveException(BadRequestException):
    """O produto existe, mas está desativado e não pode ser usado."""

    def __init__(
        self, message: str = "Produto indisponível no momento."
    ) -> None:
        super().__init__(message, code="PRODUCT_INACTIVE")


class InvalidStateTransitionException(BadRequestException):
    """Transição de status inválida para pedidos."""

    def __init__(self, current: str, target: str) -> None:
        super().__init__(
            f"Não é possível alterar o status de '{current}' para '{target}'.",
            code="INVALID_STATE_TRANSITION",
        )

# ---------------------------------------------------------------------------
# 401 - Unauthorized (autenticação)
# ---------------------------------------------------------------------------


class UnauthorizedException(DomainException):
    """Credenciais ausentes, inválidas ou expiradas."""

    def __init__(self, message: str = "Não autenticado.", code: str = "UNAUTHORIZED") -> None:
        super().__init__(message, code, )


class InvalidCredentialsException(UnauthorizedException):
    """E-mail ou senha incorretos."""

    def __init__(self) -> None:
        super().__init__("E-mail ou senha inválidos.", code="INVALID_CREDENTIALS")


class AccountLockedException(DomainException):
    """Conta temporariamente bloqueada por excesso de tentativas de login.

    Usa 429 (não 401) para não revelar se o e-mail existe e para sinalizar que
    é uma limitação de tentativas, não erro de credencial.
    """

    def __init__(self, retry_after: int = 60) -> None:
        super().__init__("Muitas tentativas. Tente novamente mais tarde.", code="ACCOUNT_LOCKED")

        self.retry_after = retry_after


class TokenExpiredException(UnauthorizedException):
    """Token JWT expirado."""

    def __init__(self) -> None:
        super().__init__("Sessão expirada. Faça login novamente.", code="TOKEN_EXPIRED")


class InvalidTokenException(UnauthorizedException):
    """Token JWT malformado ou inválido."""

    def __init__(self) -> None:
        super().__init__("Token inválido.", code="INVALID_TOKEN")

# ---------------------------------------------------------------------------
# 403 - Forbidden (autorização)
# ---------------------------------------------------------------------------


class ForbiddenException(DomainException):
    """Usuário autenticado mas sem permissão para o recurso."""

    def __init__(self, message: str = "Acesso negado.", code: str = "FORBIDDEN") -> None:
        super().__init__(message, code)


class InsufficientPermissionException(ForbiddenException):
    """Usuário não possui o papel necessário."""

    def __init__(self) -> None:
        super().__init__(
            "Acesso restrito a administradores.", code="INSUFFICIENT_PERMISSION"
        )


class AddressForbiddenException(ForbiddenException):
    """O endereço pertence a outro usuário."""

    def __init__(self) -> None:
        super().__init__(
            "Este endereço pertence a outro usuário.", code="ADDRESS_FORBIDDEN"
        )


class InactiveUserException(ForbiddenException):
    """Usuário desativado tenta acessar o sistema."""

    def __init__(self) -> None:
        super().__init__("Usuário desativado.", code="INACTIVE_USER")


class CouponNotAssignedException(ForbiddenException):
    """O cupom existe, mas não está atribuído (resgatado) a este usuário.

    Distinto de ``InvalidCouponException``: aqui o cupom pode ser perfeitamente
    válido, só não pertence ao usuário que está tentando usá-lo.
    """

    def __init__(
        self, message: str = "Este cupom não está atribuído ao seu usuário."
    ) -> None:
        super().__init__(message, code="COUPON_NOT_ASSIGNED")


class WishlistForbiddenException(ForbiddenException):
    """O item de wishlist pertence a outro usuário.

    Fecha o IDOR das rotas `/wishlists`, que antes aceitavam `user_id` arbitrário
    na query string. Agora o dono vem do token e só ele (ou um admin) pode
    ler/alterar o item.
    """

    def __init__(
        self, message: str = "Este item da lista de desejos pertence a outro usuário."
    ) -> None:
        super().__init__(message, code="WISHLIST_FORBIDDEN")


class ReviewForbiddenException(ForbiddenException):
    """A avaliação pertence a outro usuário.

    Fecha o IDOR das rotas `/reviews`, que antes aceitavam `user_id` arbitrário
    na query string. Agora o autor vem do token e só ele (ou um admin) pode
    ler/alterar/excluir a avaliação.
    """

    def __init__(
        self, message: str = "Esta avaliação pertence a outro usuário."
    ) -> None:
        super().__init__(message, code="REVIEW_FORBIDDEN")


# ---------------------------------------------------------------------------
# 404 - Not Found
# ---------------------------------------------------------------------------


class NotFoundException(DomainException):
    """Recurso não encontrado."""

    def __init__(self, message: str = "Recurso não encontrado.", code: str = "NOT_FOUND") -> None:
        super().__init__(message, code)


class UserNotFoundException(NotFoundException):
    """Usuário não encontrado no banco."""

    def __init__(self, user_id: str | None = None) -> None:
        msg = f"Usuário '{user_id}' não encontrado." if user_id else "Usuário não encontrado."
        super().__init__(msg, code="USER_NOT_FOUND")


class ProductNotFoundException(NotFoundException):
    """Produto não encontrado no banco."""

    def __init__(self) -> None:
        super().__init__("Produto não encontrado.", code="PRODUCT_NOT_FOUND")


class CategoryNotFoundException(NotFoundException):
    """Categoria não encontrada no banco."""

    def __init__(self) -> None:
        super().__init__("Categoria não encontrada.", code="CATEGORY_NOT_FOUND")


class OrderNotFoundException(NotFoundException):
    """Pedido não encontrado no banco."""

    def __init__(self, order_id: str | None = None) -> None:
        msg = f"Pedido '{order_id}' não encontrado." if order_id else "Pedido não encontrado."
        super().__init__(msg, code="ORDER_NOT_FOUND")


class AddressNotFoundException(NotFoundException):
    """Endereço não encontrado no banco."""

    def __init__(self) -> None:
        super().__init__("Endereço não encontrado.", code="ADDRESS_NOT_FOUND")


class CartNotFoundException(NotFoundException):
    """Carrinho não encontrado no banco."""

    def __init__(self) -> None:
        super().__init__("Carrinho não encontrado.", code="CART_NOT_FOUND")


class CartItemNotFoundException(NotFoundException):
    """Item de carrinho não encontrado no banco."""

    def __init__(self) -> None:
        super().__init__("Item do carrinho não encontrado.", code="CART_ITEM_NOT_FOUND")


class CouponNotFoundException(NotFoundException):
    """Cupom não encontrado no banco."""

    def __init__(self) -> None:
        super().__init__("Cupom não encontrado.", code="COUPON_NOT_FOUND")


class PaymentNotFoundException(NotFoundException):
    """Pagamento não encontrado no banco."""

    def __init__(self) -> None:
        super().__init__("Pagamento não encontrado.", code="PAYMENT_NOT_FOUND")


class NewsletterSubscriberNotFoundException(NotFoundException):
    """Inscrito da newsletter não encontrado."""

    def __init__(self) -> None:
        super().__init__(
            "Inscrição não encontrada para este e-mail.",
            code="NEWSLETTER_SUBSCRIBER_NOT_FOUND",
        )

# ---------------------------------------------------------------------------
# 409 - Conflict
# ---------------------------------------------------------------------------


class ConflictException(DomainException):
    """Conflito com o estado atual do recurso."""

    def __init__(self, message: str, code: str = "CONFLICT") -> None:
        super().__init__(message, code)


class EmailAlreadyExistsException(ConflictException):
    """E-mail já cadastrado no sistema."""

    def __init__(self) -> None:
        super().__init__("E-mail já cadastrado.", code="EMAIL_ALREADY_EXISTS")


class InsufficientStockException(ConflictException):
    """Estoque insuficiente para concluir a operação."""

    def __init__(self, product_title: str, available: int) -> None:
        super().__init__(
            f"Estoque insuficiente para '{product_title}'. Disponível: {available}.",
            code="INSUFFICIENT_STOCK",
        )


class DuplicateReviewException(ConflictException):
    """Usuário já avaliou este produto."""

    def __init__(self) -> None:
        super().__init__(
            "Você já avaliou este produto.", code="DUPLICATE_REVIEW"
        )


class DuplicateWishlistException(ConflictException):
    """Produto já está na wishlist."""

    def __init__(self) -> None:
        super().__init__(
            "Produto já está na lista de desejos.", code="DUPLICATE_WISHLIST"
        )


class CartAlreadyExistsException(ConflictException):
    """O usuário já possui um carrinho."""

    def __init__(self) -> None:
        super().__init__(
            "O usuário já possui um carrinho.", code="CART_ALREADY_EXISTS"
        )


class AddressLinkedToOrdersException(ConflictException):
    """Endereço não pode ser excluído pois há pedidos vinculados a ele."""

    def __init__(self) -> None:
        super().__init__(
            "Este endereço está vinculado a pedidos e não pode ser excluído.",
            code="ADDRESS_LINKED_TO_ORDERS",
        )


class DuplicateProductException(ConflictException):
    """Produto com título/slug já cadastrado no sistema."""

    def __init__(self, message: str = "Produto já cadastrado.") -> None:
        super().__init__(message, code="DUPLICATE_PRODUCT")

# ---------------------------------------------------------------------------
# Integrações externas (D23)
# ---------------------------------------------------------------------------


class IntegrationError(DomainException):
    """Falha genérica de um provedor externo.

    Fronteira de gateway (D23): nenhuma exceção de biblioteca/SDK deve chegar
    ao service. O gateway traduz para uma destas subclasses.
    """

    def __init__(
        self,
        provider: str,
        message: str,
        code: str = "INTEGRATION_ERROR",
    ) -> None:
        super().__init__(f"[{provider}] {message}", code)


class IntegrationUnavailableError(IntegrationError):
    """Timeout, erro de conexão ou 5xx do provedor (502/503).

    Transitório: o provedor pode se recuperar. Em webhook, a resposta é 5xx
    para o provedor reenviar (D23b).
    """

    def __init__(self, provider: str, message: str) -> None:
        super().__init__(provider, message, code="INTEGRATION_UNAVAILABLE")


class IntegrationRejectedError(IntegrationError):
    """O provedor rejeitou a requisição: payload inválido ou credencial (4xx)."""

    def __init__(self, provider: str, message: str) -> None:
        super().__init__(
            provider,
            message,
            code="INTEGRATION_REJECTED",
        )

# ---------------------------------------------------------------------------
# Frete (Melhor Envio)
# ---------------------------------------------------------------------------


class ShippingNotConfiguredException(BadRequestException):
    """A integração de frete não está configurada (token ou CEP de origem)."""

    def __init__(
        self, message: str = "O cálculo de frete ainda não está configurado."
    ) -> None:
        super().__init__(message, code="SHIPPING_NOT_CONFIGURED")


class ShippingIncompleteProductException(BadRequestException):
    """Um ou mais produtos do pedido não possuem peso/dimensões para cotar."""

    def __init__(self, message: str) -> None:
        super().__init__(message, code="SHIPPING_INCOMPLETE_PRODUCT")


class ShippingCalculationException(BadRequestException):
    """Falha ao consultar a cotação no Melhor Envio (D23a: erro visível)."""

    def __init__(self, message: str = "Não foi possível calcular o frete.") -> None:
        super().__init__(message, code="SHIPPING_CALCULATION_ERROR")


class ShippingUnavailableException(IntegrationUnavailableError):
    """Provedor de frete indisponível (timeout/5xx) — cliente vê o erro (D23a)."""

    def __init__(self, provider: str = "melhor_envio", message: str = "timeout") -> None:
        super().__init__(provider, message)
        self.message = "O serviço de frete está indisponível no momento. Tente novamente."


class ShippingApplyException(BadRequestException):
    """Falha ao aplicar o frete ao pedido (oferta inválida ou sem pedido)."""

    def __init__(self, message: str) -> None:
        super().__init__(message, code="SHIPPING_APPLY_ERROR")
