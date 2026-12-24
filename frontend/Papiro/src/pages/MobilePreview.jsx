/**
 * MobilePreview — protótipo estático do redesenho mobile (web, não app).
 *
 * Página isolada (rota /mobile-preview), fora do AppLayout e sem tocar nas
 * telas reais. Mostra 4 telas-chave em largura de celular dentro de uma
 * moldura neutra de "navegador", com padrões de site responsivo:
 *   - topo fixo com logo, busca e ícones (sem status bar / sem bottom nav)
 *   - menu de navegação em drawer (hambúrguer) para o secundário
 *   - grid de 2 colunas, chips de categoria roláveis, CTAs sticky
 */
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRightIcon,
  BagIcon,
  MenuIcon,
  SearchIcon,
  UserIcon,
} from '../components/Icons'

const LIVROS = [
  { id: 1, title: 'Dom Casmurro', author: 'Machado de Assis', price: 42.9, image: '/capas/dom-casmurro.jpg', badge: 'Curadoria' },
  { id: 2, title: 'A Hora da Estrela', author: 'Clarice Lispector', price: 38.5, image: '/capas/a-hora-da-estrela.jpg' },
  { id: 3, title: 'Grande Sertão: Veredas', author: 'João Guimarães Rosa', price: 79.9, image: '/capas/grande-sertao-veredas.jpg' },
  { id: 4, title: 'Vidas Secas', author: 'Graciliano Ramos', price: 35.9, image: '/capas/vidas-secas.jpg' },
  { id: 5, title: 'O Cortiço', author: 'Aluísio Azevedo', price: 44.0, image: '/capas/o-cortico.jpg' },
  { id: 6, title: 'Memórias Póstumas de Brás Cubas', author: 'Machado de Assis', price: 46.5, image: '/capas/memorias-postumas-de-bras-cubas.jpg' },
]

const CATEGORIAS = ['Todas', 'Ficção', 'Não-ficção', 'Clássicos', 'Poesia']

const brl = (v) => `R$ ${v.toFixed(2).replace('.', ',')}`

/* ---------- Peças reutilizadas pelas telas ---------- */

/**
 * Moldura de navegador (não de celular): só a largura de um aparelho, sem
 * barra de status e sem elementos de app nativo.
 */
function Moldura({ rotulo, children }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <span className="label-caps text-caramel-dark">{rotulo}</span>
      <div className="w-[374px] shrink-0 overflow-hidden rounded-2xl border border-line-strong bg-cream-deep shadow-card">
        {children}
      </div>
    </div>
  )
}

/**
 * Cabeçalho web responsivo (padrão do site, não de app).
 * Linha 1: logo + ícones. Linha 2: busca (no celular o campo é acessível
 * pelo ícone de busca, que expande — mantém o padrão web sem "bottom nav").
 */
function CabecalhoWeb({ menuAberto, onToggleMenu, buscaAberta, onToggleBusca }) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-cream-soft/95 backdrop-blur-sm">
      <div className="flex h-14 items-center justify-between gap-2 px-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Abrir menu"
            aria-expanded={menuAberto}
            onClick={onToggleMenu}
            className="grid h-10 w-10 place-items-center rounded-sm text-coffee"
          >
            <MenuIcon className="h-5 w-5" />
          </button>
          <span className="font-display text-xl font-medium leading-none text-coffee">
            Papiro
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Buscar"
            onClick={onToggleBusca}
            className="grid h-10 w-10 place-items-center text-coffee"
          >
            <SearchIcon />
          </button>
          <button
            type="button"
            aria-label="Minha conta"
            className="grid h-10 w-10 place-items-center text-coffee"
          >
            <UserIcon />
          </button>
          <button
            type="button"
            aria-label="Sacola"
            className="relative grid h-10 w-10 place-items-center text-coffee"
          >
            <BagIcon />
            <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 font-body text-[10px] font-semibold text-cream-soft">
              2
            </span>
          </button>
        </div>
      </div>

      {/* Busca: cole o campo aqui; no mobile o campo vive numa barra que abre. */}
      <div
        className={`overflow-hidden border-line bg-cream-soft transition-[max-height] duration-200 ${
          buscaAberta ? 'max-h-20 border-t' : 'max-h-0'
        }`}
      >
        <div className="flex items-center gap-2 px-4 py-3">
          <div className="flex flex-1 items-center gap-2 rounded-sm border border-line-strong bg-cream-deep px-3 py-2">
            <SearchIcon className="h-4 w-4 text-coffee-faint" />
            <span className="truncate font-body text-xs text-coffee-faint">
              Buscar por título ou autor…
            </span>
          </div>
          <button
            type="button"
            className="rounded-sm bg-forest px-4 py-2 font-body text-xs font-semibold text-cream-soft"
          >
            Buscar
          </button>
        </div>
      </div>

      {/* Menu de navegação em drawer (links secundários do site). */}
      {menuAberto && (
        <nav className="border-t border-line bg-cream-soft px-4 py-3">
          <ul className="space-y-1 font-body text-sm text-coffee">
            {['Início', 'Acervo', 'Mais vendidos', 'Sobre nós', 'Minha conta'].map((item) => (
              <li key={item}>
                <span className="block rounded-sm px-2 py-2 hover:bg-cream-tint">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}

/** Card de livro compacto para o grid de 2 colunas. */
function CardLivro({ livro }) {
  return (
    <article className="flex flex-col">
      <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-coffee shadow-cover">
        <img src={livro.image} alt={`Capa de ${livro.title}`} className="h-full w-full object-cover" />
        {livro.badge && (
          <span className="absolute left-2 top-2 rounded-sm bg-forest/95 px-1.5 py-0.5 font-body text-[10px] font-semibold uppercase tracking-[0.12em] text-cream-soft">
            {livro.badge}
          </span>
        )}
      </div>
      <h3 className="mt-2 line-clamp-2 font-display text-sm font-normal leading-tight text-coffee">
        {livro.title}
      </h3>
      <p className="mt-0.5 truncate font-body text-2xs text-coffee-soft">{livro.author}</p>
      <div className="mt-1.5 flex items-center justify-between gap-1">
        <span className="font-body text-sm font-semibold text-forest">{brl(livro.price)}</span>
        <button
          type="button"
          aria-label="Adicionar à sacola"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-forest text-cream-soft"
        >
          <BagIcon className="h-4 w-4" />
        </button>
      </div>
    </article>
  )
}

/** Chip de categoria (scroll horizontal, padrão de filtro web). */
function Chips() {
  return (
    <div className="flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {CATEGORIAS.map((c, i) => (
        <span
          key={c}
          className={`shrink-0 rounded-full border px-3.5 py-1.5 font-body text-xs font-medium ${
            i === 0
              ? 'border-forest bg-forest text-cream-soft'
              : 'border-line-strong bg-cream-soft text-coffee'
          }`}
        >
          {c}
        </span>
      ))}
    </div>
  )
}

/* ---------- Montagem da página ---------- */

export default function MobilePreview() {
  const navigate = useNavigate()
  const [aba, setAba] = useState(0)
  const [menuAberto, setMenuAberto] = useState(false)
  const [buscaAberta, setBuscaAberta] = useState(false)
  const abas = ['Home', 'Acervo', 'Detalhe', 'Sacola']

  useEffect(() => {
    document.documentElement.classList.add('preview-mobile')
    return () => document.documentElement.classList.remove('preview-mobile')
  }, [])

  const abrir = (i) => {
    setAba(i)
    setMenuAberto(false)
    setBuscaAberta(false)
  }

  return (
    <div className="min-h-svh bg-[#e9e5d3] px-6 py-10">
      <div className="mx-auto max-w-[1500px]">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="label-caps text-caramel-dark">Protótipo · mobile web</p>
            <h1 className="mt-2 font-display text-3xl font-normal text-forest">
              Papiro no celular — site responsivo
            </h1>
            <p className="mt-2 max-w-[46rem] font-body text-sm text-coffee-soft">
              Quatro telas-chave pensadas para o celular como <strong>site web</strong>,
              não como app: topo fixo com logo, busca e ícones, menu de navegação
              em drawer, grid de 2 colunas e chips de categoria roláveis. Sem
              barra de status nem navegação inferior de aplicativo.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 rounded-sm border border-line-strong bg-cream-soft px-5 py-3 font-body text-xs font-semibold uppercase tracking-[0.18em] text-coffee"
          >
            Voltar para a loja
          </button>
        </div>

        {/* Seletor de tela: mostra uma tela por vez, útil no celular real */}
        <div className="mb-6 flex flex-wrap justify-center gap-2">
          {abas.map((nome, i) => (
            <button
              key={nome}
              type="button"
              onClick={() => abrir(i)}
              className={`rounded-full border px-4 py-2 font-body text-xs font-medium transition-colors ${
                aba === i
                  ? 'border-forest bg-forest text-cream-soft'
                  : 'border-line-strong bg-cream-soft text-coffee'
              }`}
            >
              {nome}
            </button>
          ))}
        </div>

        <div className="flex justify-center">
          {/* ---------- Tela 1: Home ---------- */}
          {aba === 0 && (
            <Moldura rotulo="Home">
              <CabecalhoWeb
                menuAberto={menuAberto}
                onToggleMenu={() => setMenuAberto((v) => !v)}
                buscaAberta={buscaAberta}
                onToggleBusca={() => setBuscaAberta((v) => !v)}
              />
              <section className="bg-cream px-4 pb-6 pt-6">
                <p className="font-body text-2xs font-semibold uppercase tracking-[0.16em] text-caramel-dark">
                  Livraria independente · desde 2026
                </p>
                <h2 className="mt-2 font-display text-2xl font-normal leading-tight text-forest">
                  Histórias que merecem ficar por perto.
                </h2>
                <p className="mt-2 font-body text-xs leading-relaxed text-coffee-soft">
                  Uma curadoria atenta de livros para acompanhar suas pausas,
                  conversas e próximas descobertas.
                </p>
                <button
                  type="button"
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-sm bg-forest px-5 py-3 font-body text-xs font-semibold uppercase tracking-[0.18em] text-cream-soft"
                >
                  Explorar a coleção <ArrowRightIcon />
                </button>
                <div className="mt-4 flex flex-wrap items-center gap-2 font-body text-2xs text-coffee-soft">
                  <span className="rounded-full bg-cream-tint px-2 py-1">Curadoria independente</span>
                  <span className="rounded-full bg-cream-tint px-2 py-1">Envio para todo o Brasil</span>
                </div>
              </section>

              <section className="px-4 pb-2 pt-5">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-display text-lg text-forest">Destaques</h3>
                  <span className="font-body text-2xs uppercase tracking-[0.14em] text-caramel-dark">
                    Ver todos
                  </span>
                </div>
              </section>
              <div className="grid grid-cols-2 gap-3 px-4 pb-6">
                {LIVROS.slice(0, 4).map((l) => (
                  <CardLivro key={l.id} livro={l} />
                ))}
              </div>
            </Moldura>
          )}

          {/* ---------- Tela 2: Acervo ---------- */}
          {aba === 1 && (
            <Moldura rotulo="Acervo">
              <CabecalhoWeb
                menuAberto={menuAberto}
                onToggleMenu={() => setMenuAberto((v) => !v)}
                buscaAberta={buscaAberta}
                onToggleBusca={() => setBuscaAberta((v) => !v)}
              />
              <div className="bg-cream-deep px-4 pb-2 pt-3">
                <p className="font-body text-2xs text-coffee-faint">Início › Acervo</p>
                <h2 className="mt-1 font-display text-2xl font-normal text-forest">O Acervo</h2>
              </div>
              <div className="pb-1 pt-2">
                <Chips />
              </div>
              <p className="px-4 pb-2 pt-2 font-body text-2xs text-coffee-soft">
                24 títulos · página 1 de 2
              </p>
              <div className="grid grid-cols-2 gap-3 px-4 pb-6">
                {LIVROS.map((l) => (
                  <CardLivro key={l.id} livro={l} />
                ))}
              </div>
            </Moldura>
          )}

          {/* ---------- Tela 3: Detalhe do livro ---------- */}
          {aba === 2 && (
            <Moldura rotulo="Detalhe">
              <CabecalhoWeb
                menuAberto={menuAberto}
                onToggleMenu={() => setMenuAberto((v) => !v)}
                buscaAberta={buscaAberta}
                onToggleBusca={() => setBuscaAberta((v) => !v)}
              />
              <div className="bg-cream-soft px-4 pb-5 pt-4">
                <div className="flex gap-4">
                  <div className="relative aspect-[3/4] w-28 shrink-0 overflow-hidden rounded-md bg-coffee shadow-cover">
                    <img
                      src="/capas/dom-casmurro.jpg"
                      alt="Capa de Dom Casmurro"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-body text-2xs uppercase tracking-[0.14em] text-caramel-dark">
                      Clássicos
                    </p>
                    <h2 className="mt-1 font-display text-lg font-normal leading-tight text-coffee">
                      Dom Casmurro
                    </h2>
                    <p className="mt-1 font-body text-xs text-coffee-soft">Machado de Assis</p>
                    <div className="mt-2 flex items-center gap-1 font-body text-2xs text-gold">
                      ★★★★★ <span className="text-coffee-faint">(128)</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-display text-2xl text-forest">{brl(42.9)}</span>
                  <span className="font-body text-xs text-coffee-faint line-through">{brl(54.9)}</span>
                </div>
                <p className="mt-3 font-body text-xs leading-relaxed text-coffee-soft">
                  Bentinho relembra a juventude e a paixão por Capitu, num dos
                  maiores enigmas da literatura brasileira.
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-line bg-cream-deep px-4 py-3">
                <div className="flex items-center gap-1 rounded-sm border border-line-strong bg-cream-soft">
                  <button type="button" className="grid h-10 w-10 place-items-center text-coffee">−</button>
                  <span className="w-6 text-center font-body text-sm text-coffee">1</span>
                  <button type="button" className="grid h-10 w-10 place-items-center text-coffee">+</button>
                </div>
                <button
                  type="button"
                  className="flex flex-1 items-center justify-center gap-2 rounded-sm bg-forest px-4 py-3 font-body text-xs font-semibold uppercase tracking-[0.16em] text-cream-soft"
                >
                  <BagIcon className="h-4 w-4" /> Adicionar à sacola
                </button>
              </div>

              <div className="px-4 py-4">
                <h3 className="font-display text-base text-forest">Sobre o livro</h3>
                <p className="mt-2 font-body text-xs leading-relaxed text-coffee-soft">
                  Ficha técnica, avaliações e recomendações continuam logo abaixo,
                  em blocos empilhados e fáceis de rolar.
                </p>
              </div>
            </Moldura>
          )}

          {/* ---------- Tela 4: Sacola ---------- */}
          {aba === 3 && (
            <Moldura rotulo="Sacola">
              <CabecalhoWeb
                menuAberto={menuAberto}
                onToggleMenu={() => setMenuAberto((v) => !v)}
                buscaAberta={buscaAberta}
                onToggleBusca={() => setBuscaAberta((v) => !v)}
              />
              <div className="bg-cream-deep px-4 pb-3 pt-4">
                <h2 className="font-display text-2xl font-normal text-forest">Sua sacola</h2>
                <p className="mt-1 font-body text-xs text-coffee-soft">2 itens</p>
              </div>
              <div className="space-y-3 px-4">
                {[LIVROS[0], LIVROS[3]].map((l) => (
                  <div
                    key={l.id}
                    className="flex gap-3 rounded-md border border-line bg-cream-soft p-3"
                  >
                    <div className="aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-sm bg-coffee">
                      <img src={l.image} alt={l.title} className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-2 font-display text-sm leading-tight text-coffee">
                        {l.title}
                      </h3>
                      <p className="mt-0.5 truncate font-body text-2xs text-coffee-soft">{l.author}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="font-body text-sm font-semibold text-forest">
                          {brl(l.price)}
                        </span>
                        <div className="flex items-center gap-1 rounded-sm border border-line-strong bg-cream-deep">
                          <button type="button" className="grid h-8 w-8 place-items-center text-coffee">−</button>
                          <span className="w-5 text-center font-body text-xs text-coffee">1</span>
                          <button type="button" className="grid h-8 w-8 place-items-center text-coffee">+</button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 border-t border-line px-4 py-3">
                <div className="flex items-center justify-between font-body text-xs text-coffee-soft">
                  <span>Subtotal</span>
                  <span>{brl(78.8)}</span>
                </div>
                <div className="mt-1 flex items-center justify-between font-body text-xs text-coffee-soft">
                  <span>Frete</span>
                  <span className="text-forest">A calcular</span>
                </div>
                <div className="mt-2 flex items-center justify-between font-body text-base font-semibold text-forest">
                  <span>Total</span>
                  <span>{brl(78.8)}</span>
                </div>
              </div>
              <div className="border-t border-line bg-cream-soft px-4 py-3">
                <button
                  type="button"
                  className="flex w-full items-center justify-center gap-2 rounded-sm bg-forest px-5 py-3 font-body text-xs font-semibold uppercase tracking-[0.18em] text-cream-soft"
                >
                  Finalizar compra <ArrowRightIcon />
                </button>
              </div>
            </Moldura>
          )}
        </div>

        <p className="mt-8 text-center font-body text-2xs text-coffee-faint">
          Toque em “Home”, “Acervo”, “Detalhe” ou “Sacola” para trocar de tela — e
          nos ícones de menu/busca no topo para ver o drawer e a barra de busca.
        </p>
      </div>
    </div>
  )
}
