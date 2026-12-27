import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BookCard from './BookCard'
import { ArrowRightIcon } from './Icons'
import { formatarPreco } from '../api/adapters'


const LIMITE_DESTAQUES = 4

export default function LivrosDestaque({
 livros = [],
 categoriaIds = [],
 categorias = [],
 carregando = false,
}) {
 const navigate = useNavigate()
 const [categoriaAtiva, setCategoriaAtiva] = useState('Todos')

 // Só categorias com ao menos um livro NO CATÁLOGO viram filtro — o filtro
 // precisa apontar para resultados que existem de fato.
 const filtros = useMemo(() => {
 const idsComLivros = new Set(
 (categoriaIds.length ? categoriaIds : livros).map((l) => l.categoriaId),
 )
 const nomes = categorias
 .filter(
 (c) =>
 idsComLivros.has(c.id) &&
 c.titulo?.trim().toLocaleLowerCase('pt-BR') !== 'frete teste',
 )
 .map((c) => c.titulo)
 return ['Todos', ...nomes]
 }, [livros, categoriaIds, categorias])

 // Garante que um filtro selecionado que sumiu do catálogo volte para "Todos".
 const filtroAtivo = filtros.includes(categoriaAtiva)
 ? categoriaAtiva
 : 'Todos'

 const nomeDaCategoria = useMemo(() => {
 const mapa = new Map(categorias.map((c) => [c.id, c.titulo]))
 return (id) => mapa.get(id) ?? ''
 }, [categorias])

 const livrosFiltrados = useMemo(() => {
 const base =
 filtroAtivo === 'Todos'
 ? livros
 : livros.filter((l) => nomeDaCategoria(l.categoriaId) === filtroAtivo)
 return base.slice(0, LIMITE_DESTAQUES)
 }, [livros, filtroAtivo, nomeDaCategoria])

 return (
 <section id="destaques" className="bg-cream-deep py-8 sm:py-24">
 <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
 {/* Cabeçalho da seção */}
 <div className="flex flex-col items-center text-center">
 <p className="label-caps hidden text-caramel-dark sm:block">Seleção da Editora</p>

 <h2 className="font-display text-base font-normal leading-tight tracking-[-0.01em] text-forest sm:mt-3 sm:text-4xl">
 Livros em Destaque
 </h2>

 <p className="mt-2 hidden max-w-[36rem] font-body text-sm font-normal leading-relaxed text-coffee-soft sm:mt-4 sm:block sm:text-base">
 Obras cuidadosamente selecionadas pela nossa curadoria para inspirar, encantar e transformar seus momentos de leitura.
 </p>

 {/* Filtros de categoria (dinâmicos) */}
 {filtros.length > 1 && (
 <div className="-mx-5 mt-4 flex w-[calc(100%+2.5rem)] items-center gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:mt-8 sm:w-auto sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 sm:pb-0 sm:gap-3 [&::-webkit-scrollbar]:hidden">
 {filtros.map((cat) => {
 const ativo = filtroAtivo === cat
 return (
 <button
 key={cat}
 type="button"
 onClick={() => setCategoriaAtiva(cat)}
 className={`shrink-0 rounded-full border px-4 py-2 font-body text-2xs font-semibold tracking-wider uppercase transition-[color,background-color,border-color,box-shadow] duration-150 sm:rounded-sm sm:px-5 sm:py-2.5 sm:text-xs ${
 ativo
 ? 'bg-forest text-cream-soft shadow-sm'
 : 'border border-line-strong bg-cream-soft text-coffee-soft hover:border-forest hover:text-forest'
 }`}
 >
 {cat}
 </button>
 )
 })}
 </div>
 )}
 </div>

 {/* Grade de Livros */}
 <div
 role="status"
 aria-busy={carregando}
 className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 sm:mt-12 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4"
 >
 {carregando &&
 Array.from({ length: 4 }).map((_, i) => (
 <div key={`skeleton-${i}`} className="flex flex-col">
 <div className="aspect-[3/4] animate-pulse rounded-md bg-line/60" />
 <div className="mt-3 h-5 w-4/5 animate-pulse rounded-sm bg-line/60 sm:mt-5 sm:h-6" />
 <div className="mt-2 h-3 w-2/5 animate-pulse rounded-sm bg-line/50" />
 <div className="mt-3 h-5 w-1/3 animate-pulse rounded-sm bg-line/60 sm:mt-4" />
 </div>
 ))}

 {!carregando &&
 livrosFiltrados.map((book) => (
 <BookCard
 key={book.id}
 id={book.id}
 title={book.titulo}
 author={book.autor}
 price={formatarPreco(book.precoFinal)}
 oldPrice={
 book.precoOriginal != null
 ? formatarPreco(book.precoOriginal)
 : null
 }
 image={book.imagem}
 tint="bg-coffee"
 onAbrir={(id) => navigate(`/livro/${id}`)}
 />
 ))}
 </div>

 {/* Estado vazio */}
 {!carregando && livrosFiltrados.length === 0 && (
 <div className="mt-12 rounded-md border border-dashed border-line-strong bg-cream-soft/60 px-6 py-16 text-center">
 <p className="font-display text-2xl text-coffee">
 {filtroAtivo === 'Todos'
 ? 'Ainda não há livros no catálogo'
 : 'Nenhum livro nesta categoria'}
 </p>
 <p className="mt-2 font-body text-sm text-coffee-soft">
 {filtroAtivo === 'Todos'
 ? 'Assim que a curadoria publicar novos títulos, eles aparecem aqui.'
 : 'Escolha outra categoria para continuar explorando.'}
 </p>
 {filtroAtivo !== 'Todos' && (
 <button
 type="button"
 onClick={() => setCategoriaAtiva('Todos')}
 className="mt-6 rounded-sm border border-forest px-6 py-3 font-body text-xs font-semibold uppercase tracking-[0.2em] text-forest transition-colors hover:bg-forest hover:text-cream-soft"
 >
 Ver todos
 </button>
 )}
 </div>
 )}

 {/* Rodapé da seção com botão de ação */}
 {!carregando && livros.length > 0 && (
 <div className="mt-8 text-center sm:mt-14">
 <button
 type="button"
 onClick={() => navigate('/acervo')}
 className="group inline-flex items-center gap-3 rounded-sm border border-forest bg-forest anel-foco-claro px-8 py-4 font-body text-xs font-semibold uppercase tracking-[0.22em] text-cream-soft shadow-md transition-[transform,background-color,box-shadow] duration-150 hover:bg-forest-soft hover:shadow-lg "
 >
 <span>Explorar todo o acervo</span>
 <ArrowRightIcon className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
 </button>
 </div>
 )}
 </div>
 </section>
 )
}
