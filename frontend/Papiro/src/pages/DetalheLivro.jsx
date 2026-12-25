import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import Estrelas from '../components/Estrelas'
import GaleriaLivro from '../components/GaleriaLivro'
import PainelCompra from '../components/PainelCompra'
import DetalhesLivro from '../components/DetalhesLivro'
import productService from '../api/products'
import reviewService from '../api/reviews'
import {
  avaliacaoParaView,
  formatarPreco,
  mediaAvaliacoes,
  produtoParaDetalhe,
} from '../api/adapters'
import { useAuth } from '../context/auth-context'
import { useCart } from '../context/cart-context'
import wishlistService from '../api/wishlist'
import orderService from '../api/orders'


export default function DetalheLivro() {
  const { productId } = useParams()
  const id = Number(productId)
  // Fallback para o primeiro produto quando não há id ou ele é inválido.
  const idProduto = Number.isInteger(id) && id > 0 ? id : 1

  const { usuario, autenticado } = useAuth()
  const { adicionar } = useCart()

  const [produto, setProduto] = useState(null)
  const [avaliacoes, setAvaliacoes] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [nosDesejos, setNosDesejos] = useState(false)
  const [wishlistItemId, setWishlistItemId] = useState(null)
  const [feedbackDesejos, setFeedbackDesejos] = useState(null)
  const [comprou, setComprou] = useState(false)
  const [quantidade, setQuantidade] = useState(1)

  /** Carrega produto + avaliações. As avaliações nunca derrubam a página. */
  const carregar = useCallback(async () => {
    setCarregando(true)
    setErro(null)
    try {
      const [produtoResp, avaliacoesResp] = await Promise.all([
        productService.obter(idProduto),
        // Lista de avaliações nunca derruba a página: se a chamada falhar por
        // qualquer motivo, degrada para lista vazia.
        reviewService.listarPorProduto(idProduto).catch(() => []),
      ])

      const view = produtoParaDetalhe(produtoResp)
      const lista = (avaliacoesResp ?? []).map((r) =>
        avaliacaoParaView(r, usuario),
      )

      setProduto({
        ...view,
        nota: mediaAvaliacoes(lista),
        totalAvaliacoes: lista.length,
      })
      setAvaliacoes(lista)
    } catch (error) {
      setErro(error)
      setProduto(null)
      setAvaliacoes([])
    } finally {
      setCarregando(false)
    }
  }, [idProduto, usuario])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    carregar()
  }, [carregar])

  // Verifica se o usuário autenticado já comprou este livro.
  useEffect(() => {
    if (!autenticado || !produto?.id) return
    let ativo = true
    orderService
      .listar()
      .then((pedidos) => {
        if (!ativo) return
        const comprouLivro = (pedidos ?? []).some(
          (p) =>
            p.status !== 'cancelled' &&
            p.order_items?.some((item) => item.product_id === produto.id),
        )
        setComprou(comprouLivro)
      })
      .catch(() => {
        if (ativo) setComprou(false)
      })
    return () => {
      ativo = false
    }
  }, [autenticado, produto?.id])


  useEffect(() => {
    if (!autenticado || !produto) return
    let ativo = true
    wishlistService
      .buscarPorProduto(produto.id)
      .then((itens) => {
        if (!ativo) return
        const item = (itens ?? []).find(
          (i) => i.user_id === usuario?.id,
        )
        setNosDesejos(Boolean(item))
        setWishlistItemId(item?.id ?? null)
      })
      .catch(() => {})
    return () => {
      ativo = false
    }
  }, [autenticado, usuario, produto])

  /** Adiciona o produto atual à sacola (visitante: memória; logado: API). */
  /**
   * Adiciona o produto atual à sacola (visitante: memória; logado: API).
   *
   * O sucesso e o erro do add já são anunciados pelo toast global, dentro do
   * `CartContext.adicionar` — não repetir em `feedback`, que aqui é o canal
   * das avaliações e apareceria como segunda mensagem na mesma ação.
   */
  const adicionarASacola = useCallback(async () => {
    if (!produto) return
    await adicionar(
      {
        id: produto.id,
        titulo: produto.titulo,
        autor: produto.autor,
        preco: produto.preco,
        imagem: produto.imagens[0] ?? '',
        stockQty: produto.stockQty,
      },
      quantidade,
    )
  }, [adicionar, produto, quantidade])

  /** Adiciona ou remove o produto da wishlist (toggle). */
  const alternarDesejo = useCallback(async () => {
    if (!produto) return
    if (!autenticado) {
      setFeedbackDesejos({
        tipo: 'erro',
        texto: 'Entre na sua conta para guardar desejos.',
      })
      return
    }

    setFeedbackDesejos(null)

    // Remoção: já está nos desejos. Se por algum motivo não temos o id do item
    // (ex.: vindo de um 409), resolvemos via `buscarPorProduto` antes de remover.
    if (nosDesejos) {
      let itemId = wishlistItemId
      if (itemId == null) {
        try {
          const itens = await wishlistService.buscarPorProduto(produto.id)
          itemId = (itens ?? []).find((i) => i.user_id === usuario?.id)?.id ?? null
        } catch {
          itemId = null
        }
      }

      if (itemId == null) {
        setFeedbackDesejos({
          tipo: 'erro',
          texto: 'Não foi possível localizar o item para remover.',
        })
        return
      }

      try {
        await wishlistService.excluir(itemId)
        setNosDesejos(false)
        setWishlistItemId(null)
        setFeedbackDesejos({
          tipo: 'sucesso',
          texto: 'Removido da sua lista de desejos.',
        })
      } catch (error) {
        setFeedbackDesejos({
          tipo: 'erro',
          texto: error?.message ?? 'Não foi possível remover o desejo.',
        })
      }
      return
    }

    // Adição.
    try {
      const criado = await wishlistService.adicionar(produto.id)
      setNosDesejos(true)
      setWishlistItemId(criado?.id ?? null)
      setFeedbackDesejos({
        tipo: 'sucesso',
        texto: 'Guardado na sua lista de desejos.',
      })
    } catch (error) {
      // 409 = já estava na wishlist — tratamos como sucesso visual.
      if (error?.code === 'WISHLIST_DUPLICATE' || error?.status === 409) {
        setNosDesejos(true)
        setFeedbackDesejos(null)
        return
      }
      setFeedbackDesejos({
        tipo: 'erro',
        texto: error?.message ?? 'Não foi possível guardar o desejo.',
      })
    }
  }, [autenticado, usuario, produto, nosDesejos, wishlistItemId])

  /** Publica uma nova avaliação do usuário logado. */
  const enviarAvaliacao = useCallback(
    async ({ rating, comment }) => {
      if (!autenticado || !produto) return
      setEnviando(true)
      setFeedback(null)
      try {
        await reviewService.criar({
          product_id: produto.id,
          rating,
          comment,
        })
        await carregar()
        setFeedback({ tipo: 'sucesso', texto: 'Avaliação publicada.' })
      } catch (error) {
        setFeedback({
          tipo: 'erro',
          texto: error?.message ?? 'Não foi possível publicar a avaliação.',
        })
      } finally {
        setEnviando(false)
      }
    },
    [autenticado, produto, carregar],
  )

  /** Salva a edição de uma avaliação do próprio usuário. */
  const salvarEdicaoAvaliacao = useCallback(
    async (reviewId, { rating, comment }) => {
      if (!autenticado || !produto) return
      setFeedback(null)
      try {
        await reviewService.atualizar(reviewId, { rating, comment })
        await carregar()
        setFeedback({ tipo: 'sucesso', texto: 'Avaliação atualizada.' })
      } catch (error) {
        setFeedback({
          tipo: 'erro',
          texto: error?.message ?? 'Não foi possível atualizar a avaliação.',
        })
      }
    },
    [autenticado, produto, carregar],
  )

  /** Remove uma avaliação do próprio usuário. */
  const excluirAvaliacao = useCallback(
    async (reviewId) => {
      if (!autenticado) return
      setFeedback(null)
      try {
        await reviewService.excluir(reviewId)
        await carregar()
        setFeedback({ tipo: 'sucesso', texto: 'Avaliação removida.' })
      } catch (error) {
        setFeedback({
          tipo: 'erro',
          texto: error?.message ?? 'Não foi possível remover a avaliação.',
        })
      }
    },
    [autenticado, carregar],
  )

  if (carregando) {
    return (
      <main className="bg-cream-deep">
        <div className="mx-auto max-w-[1400px] px-5 pt-7 sm:px-8">
          <p className="py-24 text-center font-body text-coffee-soft">
            Carregando livro…
          </p>
        </div>
      </main>
    )
  }

  if (erro || !produto) {
    return (
      <main className="bg-cream-deep">
        <div className="mx-auto max-w-[1400px] px-5 pt-7 sm:px-8">
          <div className="py-24 text-center">
            <p className="font-display text-2xl text-coffee">
              Não encontramos este livro.
            </p>
            <p className="mt-3 font-body text-sm text-coffee-soft">
              {erro?.message ?? 'Tente novamente em instantes.'}
            </p>
            <button
              type="button"
              onClick={carregar}
              className="mt-6 rounded-sm bg-forest px-6 py-3 font-body text-xs font-semibold uppercase tracking-[0.2em] text-cream-soft transition-colors duration-150 hover:bg-forest-soft"
            >
              Tentar de novo
            </button>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="bg-cream-deep">
      <div className="mx-auto max-w-[1400px] px-0 pt-0 pb-24 sm:px-8 sm:pb-0 sm:pt-7">
        {/* Topo: galeria + informações */}
        <div className="grid items-start gap-0 sm:gap-10 lg:grid-cols-2 lg:gap-14">
          {/* Mobile: título vem ANTES da capa (leitura imediata) */}
          <div className="order-1 px-3 pt-3 sm:order-2 sm:px-0 sm:pt-0" >
            <div className="sm:hidden">
              <h1 className="font-display text-lg leading-tight tracking-[-0.01em] text-coffee">
                {produto.titulo}
              </h1>
              <p className="mt-0.5 font-body text-xs text-coffee-soft">
                {produto.autor}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <Estrelas nota={produto.nota} />
                <span className="font-body text-[11px] text-coffee-faint">
                  ({produto.totalAvaliacoes.toLocaleString('pt-BR')})
                </span>
              </div>
            </div>

            <div className="hidden sm:block">
              <h1 className="font-display text-4xl leading-[1.1] font-normal tracking-[-0.01em] text-coffee">
                {produto.titulo}
              </h1>

              <p className="mt-3 font-body text-base font-medium text-coffee-soft">
                por{' '}
                <span className="text-coffee font-semibold">{produto.autor}</span>{' '}
                (Autor)
              </p>

              <div className="mt-3.5 flex flex-wrap items-center gap-3">
                <Estrelas nota={produto.nota} />
                <span className="font-body text-xs font-medium text-coffee-soft">
                  {produto.nota} ({produto.totalAvaliacoes.toLocaleString('pt-BR')}{' '}
                  avaliações)
                </span>
                <a
                  href="#avaliacoes"
                  className="font-body text-xs font-medium text-coffee transition-colors duration-150 hover:text-gold"
                >
                  Ler avaliações
                </a>
              </div>

              <p className="mt-6 max-w-[38rem] font-body text-sm font-normal leading-relaxed text-coffee-soft">
                {produto.subtitulo}
              </p>

              <div className="mt-8 rounded-md border border-line bg-cream-soft p-7">
                <PainelCompra
                  preco={formatarPreco(produto.preco)}
                  precoAntigo={
                    produto.precoAntigo ? formatarPreco(produto.precoAntigo) : null
                  }
                  desconto={produto.desconto}
                  stockQty={produto.stockQty}
                  onAdicionar={adicionarASacola}
                  feedback={feedback}
                  onAdicionarDesejos={alternarDesejo}
                  nosDesejos={nosDesejos}
                  feedbackDesejos={feedbackDesejos}
                />
              </div>
            </div>
          </div>

          <div className="order-2 px-3 sm:order-1 sm:px-0">
            <GaleriaLivro imagens={produto.imagens} titulo={produto.titulo} />
          </div>
        </div>

        {/* Mobile: preço + descrição + CTA fixo no rodapé */}
        <div className="sm:hidden">
          <div className="border-t border-line px-3 py-3">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-xl text-forest">{formatarPreco(produto.preco)}</span>
              {produto.precoAntigo && (
                <span className="font-body text-xs text-coffee-faint line-through">
                  {formatarPreco(produto.precoAntigo)}
                </span>
              )}
              {produto.desconto && (
                <span className="ml-auto rounded-sm bg-forest/10 px-1.5 py-0.5 font-body text-[10px] font-semibold text-forest">
                  {produto.desconto}
                </span>
              )}
            </div>
            <p className="mt-2 font-body text-xs leading-relaxed text-coffee-soft">
              {produto.subtitulo}
            </p>
          </div>
        </div>

        {/* Seções retráteis */}
        <div id="avaliacoes" className="mt-2 border-b border-line px-3 sm:mt-16 sm:px-0">
          <DetalhesLivro
            descricao={produto.descricao}
            ficha={produto}
            avaliacoes={avaliacoes}
            autenticado={autenticado}
            comprou={comprou}
            enviando={enviando}
            feedback={feedback}
            onAvaliar={enviarAvaliacao}
            onEditarAvaliacao={salvarEdicaoAvaliacao}
            onExcluirAvaliacao={excluirAvaliacao}
          />
        </div>
      </div>

      {/* CTA flutuante fixo no rodapé (só mobile) */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-line bg-cream-soft/95 px-3 py-2.5 backdrop-blur-sm sm:hidden">
        <div className="flex items-center rounded-full border border-line-strong bg-cream-deep">
          <button type="button" onClick={() => setQuantidade((q) => Math.max(1, q - 1))} className="grid h-9 w-9 place-items-center text-coffee">−</button>
          <span className="w-5 text-center font-body text-xs text-coffee">{quantidade}</span>
          <button type="button" onClick={() => setQuantidade((q) => q + 1)} className="grid h-9 w-9 place-items-center text-coffee">+</button>
        </div>
        <button
          type="button"
          data-testid="btn-add-carrinho-mobile"
          onClick={adicionarASacola}
          disabled={produto.stockQty !== undefined && produto.stockQty !== null && produto.stockQty <= 0}
          className="flex flex-1 items-center justify-center gap-2 rounded-full bg-forest px-4 py-2.5 font-body text-[11px] font-semibold uppercase tracking-[0.14em] text-cream-soft disabled:opacity-50"
        >
          {produto.stockQty !== undefined && produto.stockQty !== null && produto.stockQty <= 0 ? 'Esgotado' : 'Adicionar à sacola'}
        </button>
      </div>
    </main>
  )
}
