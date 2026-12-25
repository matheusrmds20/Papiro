/**
 * BookCard — capa em fundo próprio, com sobreposição discreta ao passar o mouse.
 * `tint` dá o tom de fundo quando a imagem não preenche a área.
 */
import { atributosCapa } from '../lib/imagemCapa'

export default function BookCard({
 id,
 title,
 author,
 price,
 oldPrice,
 image,
 tint = 'bg-coffee',
 badge = null,
 onAbrir,
}) {
 return (
 <article className="group flex flex-col" data-testid={`book-card-${id}`}>
 <a
 href="#"
 onClick={(event) => {
 event.preventDefault()
 onAbrir?.(id)
 }}
 className="block "
 >
 <div
 className={`relative aspect-[3/4] overflow-hidden rounded-md ${tint} shadow-cover`}
 >
 <img
 src={image}
 alt={`Capa de ${title}`}
 className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-cozy)] group-hover:scale-[1.04]"
 {...atributosCapa(image, { larguraExibida: 320, ajuste: 'cover-retrato' })}
 />

 {/* Selo de curadoria (ex.: produto marcado como destaque na API) */}
 {badge && (
 <span className="absolute left-1.5 top-1.5 z-10 rounded-sm bg-forest/95 px-1.5 py-0.5 font-body text-[9px] font-semibold uppercase tracking-[0.08em] text-cream-soft shadow-sm backdrop-blur-sm sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-2xs sm:tracking-[0.16em]">
 {badge}
 </span>
 )}

 {/* Véu ao passar o mouse */}
 <div className="absolute inset-0 bg-forest/0 transition-colors duration-500 group-hover:bg-forest/25" />
 </div>
 </a>

 <div className="mt-1.5 flex flex-1 flex-col sm:mt-5">
 <h3 className="line-clamp-1 font-body text-[13px] font-medium leading-tight text-coffee sm:line-clamp-none sm:font-display sm:text-xl sm:font-normal sm:leading-snug">
 <a
 href="#"
 onClick={(event) => {
 event.preventDefault()
 onAbrir?.(id)
 }}
 className="transition-colors duration-150 hover:text-gold "
 >
 {title}
 </a>
 </h3>

 <p className="mt-0.5 truncate font-body text-[11px] text-coffee-faint sm:mt-1.5 sm:text-xs sm:font-medium sm:uppercase sm:tracking-[0.14em] sm:text-coffee-soft">
 {author}
 </p>

 <p className="mt-1 flex items-baseline gap-2 sm:mt-3.5 sm:gap-3">
 <span className="font-body text-[13px] font-semibold text-forest sm:text-base">
 {price}
 </span>
 {oldPrice && (
 <span className="font-body text-xs font-normal text-coffee-faint line-through">
 {oldPrice}
 </span>
 )}
 </p>
 </div>
 </article>
 )
}
