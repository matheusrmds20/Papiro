
from decimal import Decimal

import pytest

from app.domain.exceptions import InvalidCouponException
from app.domain.pricing import (
    Desconto,
    calcular_desconto,
    calcular_totais,
    preco_com_desconto_produto,
    quantize,
    to_decimal,
)


def make_desconto(**kwargs):
    fields = dict(
        code="PROMO10",
        tipo="percentage",
        valor=Decimal("10"),
        minimo_compra=None,
        teto=None,
    )
    fields.update(kwargs)
    return Desconto(**fields)


class Item:
    def __init__(self, price, quantity):
        self.price = price
        self.quantity = quantity


class TestToDecimal:
    def test_float_sem_lixo_binario(self):

        assert to_decimal(0.1) == Decimal("0.1")

    def test_none_vira_zero(self):
        assert to_decimal(None) == Decimal("0")

    def test_decimal_passa_intacto(self):
        d = Decimal("1.23")
        assert to_decimal(d) is d


class TestCalcularTotaisSemCupom:
    def test_soma_simples(self):
        itens = [Item(50.0, 2)]
        subtotal, desconto, frete, total = calcular_totais(itens)

        assert subtotal == 100.0
        assert desconto == 0.0
        assert frete == 0.0
        assert total == 100.0

    def test_sem_deriva_de_centavos(self):
        """Caso clássico: 0.1 + 0.2 em float != 0.3."""
        itens = [Item(0.1, 1), Item(0.2, 1)]
        subtotal, _, _, total = calcular_totais(itens)

        assert subtotal == 0.3
        assert total == 0.3

    def test_arredonda_para_centavos(self):
        # 3 x 10.005 = 30.015 -> HALF_UP -> 30.02 (float daria 30.014999...).
        itens = [Item(10.005, 3)]
        subtotal, _, _, _ = calcular_totais(itens)

        assert subtotal == 30.02

    def test_aceita_dict(self):

        subtotal, _, _, total = calcular_totais(
            [{"price": 25.0, "quantity": 4}]
        )

        assert subtotal == 100.0
        assert total == 100.0


class TestCalcularTotaisComCupom:
    def test_percentual(self):
        subtotal, desconto, _, total = calcular_totais(
            [Item(100.0, 1)], desconto=make_desconto(valor=Decimal("10"))
        )

        assert subtotal == 100.0
        assert desconto == 10.0
        assert total == 90.0

    def test_fixo(self):
        _, desconto, _, total = calcular_totais(
            [Item(100.0, 1)],
            desconto=make_desconto(
                tipo="fixed", valor=Decimal("15")
            ),
        )

        assert desconto == 15.0
        assert total == 85.0

    def test_teto_max_discount(self):
        _, desconto, _, total = calcular_totais(
            [Item(100.0, 1)],
            desconto=make_desconto(valor=Decimal("50"), teto=Decimal("20")),
        )

        assert desconto == 20.0
        assert total == 80.0

    def test_desconto_nunca_ultrapassa_subtotal(self):

        _, desconto, _, total = calcular_totais(
            [Item(30.0, 1)],
            desconto=make_desconto(
                tipo="fixed", valor=Decimal("100")
            ),
        )

        assert desconto == 30.0
        assert total == 0.0

    def test_frete_entra_no_total(self):
        subtotal, desconto, frete, total = calcular_totais(
            [Item(100.0, 1)],
            desconto=make_desconto(valor=Decimal("10")),
            shipping_cost=27.5,
        )

        assert subtotal == 100.0
        assert desconto == 10.0
        assert frete == 27.5
        assert total == 117.5


class TestMinPurchase:
    def test_exatamente_no_limite_e_aceito(self):

        itens = [Item(33.33, 3)]
        with pytest.raises(InvalidCouponException):
            calcular_totais(
                itens, desconto=make_desconto(minimo_compra=Decimal("100"))
            )


        _, _, _, total = calcular_totais(
            [Item(100.0, 1)], desconto=make_desconto(minimo_compra=Decimal("100"))
        )
        assert total == 90.0

    def test_abaixo_do_minimo_falha(self):
        with pytest.raises(InvalidCouponException):
            calcular_totais(
                [Item(50.0, 1)], desconto=make_desconto(minimo_compra=Decimal("100"))
            )

    def test_sem_min_purchase_nao_falha(self):
        _, _, _, total = calcular_totais(
            [Item(1.0, 1)], desconto=make_desconto(minimo_compra=None)
        )
        assert total == 0.9


class TestCalcularDescontoIsolado:
    def test_sem_cupom_e_zero(self):
        assert calcular_desconto(Decimal("100"), None) == Decimal("0")

    def test_quantiza_centavos(self):

        desconto = make_desconto(valor=Decimal("10"))
        assert calcular_desconto(Decimal("33.33"), desconto) == Decimal("3.33")


class TestQuantize:
    def test_half_up(self):

        assert quantize(Decimal("2.345")) == Decimal("2.35")


class TestPrecoComDescontoProduto:
    """Preço unitário gravado no pedido — o valor que o cliente paga."""

    def test_sem_desconto_mantem_o_preco(self):
        assert preco_com_desconto_produto(Decimal("50.00"), None) == Decimal("50.00")

    def test_discount_pct_zero_nao_altera(self):
        assert preco_com_desconto_produto(Decimal("50.00"), 0) == Decimal("50.00")

    def test_aplica_percentual(self):
        assert preco_com_desconto_produto(Decimal("100.00"), 10) == Decimal("90.00")

    def test_quantiza_em_centavos(self):
        # 33.33 com 15% = 28.3305 -> 28.33
        assert preco_com_desconto_produto(Decimal("33.33"), 15) == Decimal("28.33")

    def test_desconto_total_zera(self):
        assert preco_com_desconto_produto(Decimal("50.00"), 100) == Decimal("0.00")

    def test_aceita_float_do_modelo(self):
        # `product.price` chega como float do SQLAlchemy.
        assert preco_com_desconto_produto(50.0, 20) == Decimal("40.00")

    def test_desconto_negativo_e_ignorado(self):
        assert preco_com_desconto_produto(Decimal("50.00"), -10) == Decimal("50.00")
