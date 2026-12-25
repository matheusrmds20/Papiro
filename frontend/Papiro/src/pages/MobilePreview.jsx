/**
 * MobilePreview — protótipo estático do redesenho mobile (web, não app).
 *
 * Página isolada (rota /mobile-preview), fora do AppLayout e sem tocar nas
 * telas reais. Mostra 4 telas-chave em largura de celular, com padrões de
 * site responsivo e densidade de "web mobile":
 *   - topo fixo com logo, busca e ícones (sem status bar / sem bottom nav)
 *   - menu de navegação em drawer (hambúrguer) para o secundário
 *   - topo de página enxuto: títulos pequenos, sem parágrafos descritivos
 *   - grid de 2 colunas denso (título 1 linha, autor pequeno, preço forte)
 *   - detalhe: título acima da capa, CTA fixo no rodapé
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

/** Moldura de navegador (não de celular): só a largura de um aparelho. */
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

/** Cabeçalho web responsivo compacto: logo + ícones, busca expansível no mobile. */
function CabecalhoWeb({ menuAberto, onToggleMenu, buscaAberta, onToggleBusca }) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-cream-soft/95 backdrop-blur-sm">
      <div className="flex h-12 items-center justify-between gap-2 px-3">
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Abrir menu"
            aria-expanded={menuAberto}
            onClick={onToggleMenu}
            className="grid h-10 w-10 place-items-center rounded-sm text-coffee"
          >
            <MenuIcon className="h-5 w-5" />
          </button>
          <span className="font-display text-lg font-medium leading-none text-coffee">
            Papiro
          </span>
        </div>
        <div className="flex items-center gap-0.5">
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
            <span className="absolute right-0.5 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 font-body text-[10px] font-semibold text-cream-soft">
              2
            </span>
          </button>
        </div>
      </div>

      {/* Busca: barra que abre no mobile, colada no topo. */}
      <div
        className={`overflow-hidden border-line bg-cream-soft transition-[max-height] duration-200 ${
          buscaAberta ? 'max-h-20 border-t' : 'max-h-0'
        }`}
      >
        <div className="flex items-center gap-2 px-3 py-2.5">
          <div className="flex flex-1 items-center gap-2 rounded-full border border-line-strong bg-cream-deep px-3 py-2">
            <SearchIcon className="h-4 w-4 text-coffee-faint" />
            <span className="truncate font-body text-xs text-coffee-faint">
              Buscar por título ou autor…
            </span>
          </div>
          <button
            type="button"
            className="rounded-full bg-forest px-3.5 py-2 font-body text-xs font-semibold text-cream-soft"
          >
            Buscar
          </button>
        </div>
      </div>

      {/* Menu de navegação em drawer (links secundários do site). */}
      {menuAberto && (
        <nav className="border-t border-line bg-cream-soft px-3 py-2">
          <ul className="font-body text-sm text-coffee">
            {['Início', 'Acervo', 'Mais vendidos', 'Sobre nós', 'Minha conta'].map((item) => (
              <li key={item}>
                <span className="block rounded-sm px-2 py-2.5 hover:bg-cream-tint">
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

/** Card de livro denso: capa + título 1 linha + autor + preço com ação. */
function CardLivro({ livro }) {
  return (
    <article className="flex flex-col">
      <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-coffee shadow-cover">
        <img src={livro.image} alt={`Capa de ${livro.title}`} className="h-full w-full object-cover" />
        {livro.badge && (
          <span className="absolute left-1.5 top-1.5 rounded-sm bg-forest/95 px-1.5 py-0.5 font-body text-[9px] font-semibold uppercase tracking-[0.08em] text-cream-soft">
            {livro.badge}
          </span>
        )}
      </div>
      <h3 className="mt-1.5 line-clamp-1 font-body text-[13px] font-medium leading-tight text-coffee">
        {livro.title}
      </h3>
      <p className="mt-0.5 truncate font-body text-[11px] text-coffee-faint">{livro.author}</p>
      <div className="mt-1 flex items-center justify-between gap-1">
        <span className="font-body text-[13px] font-semibold text-forest">{brl(livro.price)}</span>
        <button
          type="button"
          aria-label="Adicionar à sacola"
          className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-forest text-cream-soft"
        >
          <BagIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  )
}

/** Chip de categoria (scroll horizontal, padrão de filtro web). */
function Chips() {
  return (
    <div className="flex gap-1.5 overflow-x-auto px-3 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {CATEGORIAS.map((c, i) => (
        <span
          key={c}
          className={`shrink-0 rounded-full border px-3 py-1 font-body text-[11px] font-medium ${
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
              Versão densa de <strong>web mobile</strong>: topo enxuto, cards
              compactos (título 1 linha, autor pequeno, preço forte), grid de 2
              colunas e detalhe com título acima da capa e CTA fixo no rodapé.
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
              {/* Hero enxuto: cabe na metade da tela */}
              <section className="bg-cream px-3 py-4">
                <p className="font-body text-[10px] font-semibold uppercase tracking-[0.14em] text-caramel-dark">
                  Livraria independente
                </p>
                <h2 className="mt-1 font-display text-xl font-normal leading-tight text-forest">
                  Histórias para ficar por perto.
                </h2>
                <button
                  type="button"
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-4 py-2.5 font-body text-[11px] font-semibold uppercase tracking-[0.14em] text-cream-soft"
                >
                  Explorar a coleção <ArrowRightIcon className="h-3.5 w-3.5" />
                </button>
              </section>

              <section className="bg-cream-deep px-3 pb-1 pt-3">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-display text-base text-forest">Destaques</h3>
                  <span className="font-body text-[11px] font-medium text-caramel-dark">
                    Ver todos
                  </span>
                </div>
              </section>
              <div className="grid grid-cols-2 gap-x-3 gap-y-4 bg-cream-deep px-3 pb-4">
                {LIVROS.slice(0, 4).map((l) => (
                  <CardLivro key={l.id} livro={l} />
                ))}
              </div>

              <section className="bg-cream px-3 pb-1 pt-3">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-display text-base text-forest">Promoções</h3>
                  <span className="font-body text-[11px] font-medium text-caramel-dark">
                    Ver todos
                  </span>
                </div>
              </section>
              <div className="grid grid-cols-2 gap-x-3 gap-y-4 bg-cream px-3 pb-4">
                {LIVROS.slice(2, 4).map((l) => (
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
              {/* Topo enxuto: título pequeno + busca inline */}
              <div className="px-3 pb-2 pt-3">
                <div className="flex items-baseline justify-between">
                  <h2 className="font-display text-lg font-normal text-forest">Acervo</h2>
                  <span className="font-body text-[11px] text-coffee-faint">24 títulos</span>
                </div>
                <div className="mt-2 flex items-center gap-2 rounded-full border border-line-strong bg-cream-soft px-3 py-2">
                  <SearchIcon className="h-4 w-4 text-coffee-faint" />
                  <span className="truncate font-body text-xs text-coffee-faint">
                    Buscar por título, autor ou ISBN…
                  </span>
                </div>
              </div>
              <div className="pb-1 pt-1">
                <Chips />
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-4 px-3 pb-5 pt-2">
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
              {/* Título acima da capa (leitura imediata) */}
              <div className="bg-cream-soft px-3 pb-3 pt-3">
                <p className="font-body text-[10px] font-semibold uppercase tracking-[0.12em] text-caramel-dark">
                  Clássicos
                </p>
                <h2 className="mt-1 font-display text-lg font-normal leading-tight text-coffee">
                  Dom Casmurro
                </h2>
                <p className="mt-0.5 font-body text-xs text-coffee-soft">Machado de Assis</p>
                <div className="mt-1 flex items-center gap-1 font-body text-[11px] text-gold">
                  ★★★★★ <span className="text-coffee-faint">(128)</span>
                </div>
              </div>

              {/* Capa mais baixa, ocupando a largura */}
              <div className="bg-cream-soft px-3 pb-3">
                <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-coffee shadow-cover">
                  <img
                    src="/capas/dom-casmurro.jpg"
                    alt="Capa de Dom Casmurro"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              {/* Preço + descrição */}
              <div className="border-t border-line px-3 py-3">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-xl text-forest">{brl(42.9)}</span>
                  <span className="font-body text-xs text-coffee-faint line-through">{brl(54.9)}</span>
                  <span className="ml-auto rounded-sm bg-forest/10 px-1.5 py-0.5 font-body text-[10px] font-semibold text-forest">
                    −22%
                  </span>
                </div>
                <p className="mt-2 font-body text-xs leading-relaxed text-coffee-soft">
                  Bentinho relembra a juventude e a paixão por Capitu, num dos
                  maiores enigmas da literatura brasileira.
                </p>
              </div>

              <div className="px-3 py-2">
                <h3 className="font-display text-sm text-forest">Sobre o livro</h3>
                <p className="mt-1 font-body text-xs leading-relaxed text-coffee-soft">
                  Ficha técnica, avaliações e recomendações continuam abaixo, em
                  blocos empilhados.
                </p>
              </div>

              {/* CTA fixo no rodapé no mobile */}
              <div className="sticky bottom-0 flex items-center gap-2 border-t border-line bg-cream-soft px-3 py-2.5">
                <div className="flex items-center rounded-full border border-line-strong bg-cream-deep">
                  <button type="button" className="grid h-9 w-9 place-items-center text-coffee">−</button>
                  <span className="w-5 text-center font-body text-xs text-coffee">1</span>
                  <button type="button" className="grid h-9 w-9 place-items-center text-coffee">+</button>
                </div>
                <button
                  type="button"
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-forest px-4 py-2.5 font-body text-[11px] font-semibold uppercase tracking-[0.14em] text-cream-soft"
                >
                  Adicionar à sacola
                </button>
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
              <div className="px-3 pb-1 pt-3">
                <h2 className="font-display text-lg font-normal text-forest">Sua sacola</h2>
                <p className="font-body text-[11px] text-coffee-soft">2 itens</p>
              </div>
              <div className="space-y-2 px-3 pt-2">
                {[LIVROS[0], LIVROS[3]].map((l) => (
                  <div
                    key={l.id}
                    className="flex gap-3 rounded-md border border-line bg-cream-soft p-2.5"
                  >
                    <div className="aspect-[3/4] w-14 shrink-0 overflow-hidden rounded-sm bg-coffee">
                      <img src={l.image} alt={l.title} className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-1 font-body text-[13px] font-medium leading-tight text-coffee">
                        {l.title}
                      </h3>
                      <p className="mt-0.5 truncate font-body text-[11px] text-coffee-faint">{l.author}</p>
                      <div className="mt-1.5 flex items-center justify-between">
                        <span className="font-body text-[13px] font-semibold text-forest">
                          {brl(l.price)}
                        </span>
                        <div className="flex items-center rounded-full border border-line-strong bg-cream-deep">
                          <button type="button" className="grid h-7 w-7 place-items-center text-coffee">−</button>
                          <span className="w-4 text-center font-body text-[11px] text-coffee">1</span>
                          <button type="button" className="grid h-7 w-7 place-items-center text-coffee">+</button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 border-t border-line px-3 py-2">
                <div className="flex items-center justify-between font-body text-[11px] text-coffee-soft">
                  <span>Subtotal</span>
                  <span>{brl(78.8)}</span>
                </div>
                <div className="mt-0.5 flex items-center justify-between font-body text-[11px] text-coffee-soft">
                  <span>Frete</span>
                  <span className="text-forest">A calcular</span>
                </div>
                <div className="mt-1.5 flex items-center justify-between font-body text-sm font-semibold text-forest">
                  <span>Total</span>
                  <span>{brl(78.8)}</span>
                </div>
              </div>
              <div className="border-t border-line bg-cream-soft px-3 py-2.5">
                <button
                  type="button"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-forest px-4 py-2.5 font-body text-[11px] font-semibold uppercase tracking-[0.14em] text-cream-soft"
                >
                  Finalizar compra <ArrowRightIcon className="h-3.5 w-3.5" />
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
