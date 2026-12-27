from dataclasses import dataclass
from decimal import ROUND_HALF_UP, Decimal

from app.domain.exceptions import InvalidCouponException

# Quantizador para centavos: 2 casas, arredondamento comercial.
CENTAVO = Decimal("0.01")


def to_decimal(value) -> Decimal:


    if value is None:
        return Decimal("0")
    if isinstance(value, Decimal):
        return value
    return Decimal(str(value))


def quantize(valor: Decimal) -> Decimal:

    return valor.quantize(CENTAVO, rounding=ROUND_HALF_UP)


@dataclass(frozen=True)
class Desconto:
    """Valor de desconto já materializado, sem referência a ORM.

    O pricing só conhece estes campos. Quem carrega o ``Coupon`` do banco
    (OrderService) converte para ``Desconto`` antes de chamar as funções.
    """

    code: str
    tipo: str  # "percentage" | "fixed"
    valor: Decimal
    minimo_compra: Decimal | None = None
    teto: Decimal | None = None


def calcular_desconto(subtotal: Decimal, desconto: Desconto | None) -> Decimal:

    if desconto is None:
        return Decimal("0")

    if desconto.tipo == "percentage":
        valor = subtotal * (desconto.valor / Decimal("100"))
    else:
        valor = desconto.valor

    if desconto.teto is not None:
        valor = min(valor, desconto.teto)

    if valor < 0:
        valor = Decimal("0")

    return quantize(min(valor, subtotal))


def calcular_totais(
    itens,
    desconto: Desconto | None = None,
    shipping_cost=0,
):

    subtotal = Decimal("0")
    for item in itens:
        preco = to_decimal(_get(item, "price"))
        quantidade = int(_get(item, "quantity") or 0)
        subtotal += preco * quantidade
    subtotal = quantize(subtotal)

    if desconto is not None:
        minimo = desconto.minimo_compra
        if minimo is not None and subtotal < minimo:
            raise InvalidCouponException(
                f"O cupom '{desconto.code}' exige uma compra mínima "
                f"de {minimo}."
            )

    valor_desconto = calcular_desconto(subtotal, desconto)
    frete = quantize(to_decimal(shipping_cost))

    total = quantize(subtotal - valor_desconto + frete)

    return (
        float(subtotal),
        float(valor_desconto),
        float(frete),
        float(total),
    )


def _get(item, campo):

    if isinstance(item, dict):
        return item.get(campo)
    return getattr(item, campo, None)


def preco_com_desconto_produto(preco_base: Decimal, discount_pct: int | None) -> Decimal:
    """Calcula o preço final do produto aplicando o percentual de desconto se houver."""
    base = to_decimal(preco_base)
    pct = int(discount_pct or 0)
    if pct <= 0:
        return quantize(base)
    fator = Decimal("1") - (to_decimal(pct) / Decimal("100"))
    return quantize(base * fator)
