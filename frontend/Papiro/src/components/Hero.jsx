import { ArrowRightIcon } from './Icons'
import { atributosCapa } from '../lib/imagemCapa'


export default function Hero() {
 return (
 <section className="bg-cream-deep">
 <div className="mx-auto grid max-w-[1400px] items-center gap-4 px-4 pb-4 pt-4 sm:gap-10 sm:px-8 sm:py-16 lg:grid-cols-2 lg:gap-16 lg:px-12 lg:py-20 xl:gap-24">
 <div className="max-w-[34rem] lg:py-6">
 <p className="label-caps text-caramel-dark">Livraria independente<span className="hidden sm:inline"> · desde 2026</span></p>

 <h1 className="mt-1.5 font-display text-xl font-normal leading-tight tracking-[-0.01em] text-forest sm:mt-5 sm:text-4xl sm:font-semibold lg:text-5xl">
 Histórias que merecem ficar por perto.
 </h1>

 <p className="mt-2 hidden max-w-[30rem] font-body text-sm font-normal leading-relaxed text-coffee-soft sm:mt-6 sm:block sm:text-base">
 Uma curadoria atenta de livros para acompanhar suas pausas, conversas e próximas descobertas.
 </p>

 <div className="mt-3 flex flex-col items-start sm:mt-8">
 <a
 href="#destaques"
 className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-forest anel-foco-claro px-7 py-2.5 font-body text-[11px] font-semibold uppercase tracking-[0.14em] text-cream-soft transition-colors duration-150 ease-[var(--ease-cozy)] hover:bg-forest-soft sm:rounded-sm sm:py-3.5 sm:text-xs sm:tracking-[0.18em] "
 >
 Explorar a coleção
 <ArrowRightIcon className="h-4 w-4 transition-transform duration-150 ease-[var(--ease-cozy)] group-hover:translate-x-1" />
 </a>

 </div>

 <ul className="mt-8 hidden max-w-[32rem] grid-cols-1 gap-3 border-t border-line-strong/80 pt-5 sm:mt-14 sm:grid sm:grid-cols-3 sm:gap-5 sm:pt-6">
 <li className="font-body text-2xs font-semibold uppercase leading-relaxed tracking-[0.12em] text-coffee-soft">
 Curadoria<br />
 <span className="text-forest">independente</span>
 </li>
 <li className="border-line-strong/80 font-body text-2xs font-semibold uppercase leading-relaxed tracking-[0.12em] text-coffee-soft sm:border-l sm:pl-5">
 Envio para<br />
 <span className="text-forest">todo o Brasil</span>
 </li>
 <li className="border-line-strong/80 font-body text-2xs font-semibold uppercase leading-relaxed tracking-[0.12em] text-coffee-soft sm:border-l sm:pl-5">
 Compra<br />
 <span className="text-forest">100% segura</span>
 </li>
 </ul>
 </div>

 <div className="hidden aspect-[4/3] w-full max-w-[620px] overflow-hidden rounded-md bg-forest/10 sm:mx-auto sm:block sm:aspect-square">
 <img
 src="/Stack_of_old_books_on_20261009132000.jpg"
 alt="Pilha de livros antigos"
 className="h-full w-full object-cover"
 {...atributosCapa("/Stack_of_old_books_on_20261009132000.jpg", { larguraExibida: 620, ajuste: 'cover-paisagem', prioridade: true })}
 />
 </div>
 </div>
 </section>
 )
}
