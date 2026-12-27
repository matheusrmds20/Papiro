
import { atributosCapa } from '../lib/imagemCapa'
export default function ResumoPedido({
  itens,
  subtotal,
  frete,
  desconto = 0,
  cupom,
  total,
  formatarPreco,
}) {
  return (
    <aside className="rounded-md border border-line bg-cream-tint/60 p-4 sm:p-7">
      <div className="flex items-baseline justify-between gap-4 border-b border-line pb-4">
        <h2 className="font-display text-xl font-normal text-coffee">
          Resumo do pedido
        </h2>
        <span className="font-body text-sm font-semibold text-coffee">
          Preço
        </span>
      </div>

      <ul className="divide-y divide-line">
        {itens.map((item) => (
          <li key={item.id} className="flex gap-3 py-3 sm:gap-4 sm:py-5">
            <img
              src={item.imagem}
              alt={`Capa de ${item.titulo}`}
              className="h-[72px] w-12 shrink-0 rounded-sm object-contain shadow-sm sm:h-[92px] sm:w-16"
            {...atributosCapa(item.imagem, { larguraExibida: 92, ajuste: 'contain' })}
            />

            <div className="min-w-0 flex-1">
              <h3 className="line-clamp-2 font-display text-sm font-medium leading-snug text-coffee sm:text-lg">
                {item.titulo}
              </h3>
              <p className="mt-0.5 font-body text-xs font-medium text-coffee-soft">
                {item.autor}
              </p>
              {item.quantidade > 1 && (
                <p className="mt-1 font-body text-xs font-normal text-coffee-faint">
                  {item.quantidade} exemplares
                </p>
              )}
            </div>

            <span className="shrink-0 font-body text-sm font-semibold text-coffee">
              {formatarPreco(item.preco * item.quantidade)}
            </span>
          </li>
        ))}
      </ul>

      <dl className="flex flex-col gap-2 border-t border-line pt-3 sm:gap-3 sm:pt-5">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="font-body text-sm font-medium text-coffee-soft">Subtotal</dt>
          <dd className="font-body text-sm font-medium text-coffee">
            {formatarPreco(subtotal)}
          </dd>
        </div>

        {desconto > 0 && (
          <div className="flex items-baseline justify-between gap-4">
            <dt className="font-body text-sm font-medium text-forest">
              Desconto {cupom?.code ? `(${cupom.code})` : ''}
            </dt>
            <dd className="font-body text-sm font-medium text-forest">
              −{formatarPreco(desconto)}
            </dd>
          </div>
        )}

        <div className="flex items-baseline justify-between gap-4">
          <dt className="font-body text-sm font-medium text-coffee-soft">Frete</dt>
          <dd className="font-body text-sm font-medium text-coffee">
            {frete === 0 ? 'Grátis' : formatarPreco(frete)}
          </dd>
        </div>
      </dl>

      <div className="mt-3 flex items-baseline justify-between gap-4 border-t border-line-strong pt-3 sm:mt-5 sm:pt-5">
        <span className="font-body text-base font-semibold text-coffee sm:text-lg">
          Total
        </span>
        <span className="font-display text-xl font-semibold text-forest sm:text-2xl">
          {formatarPreco(total)}
        </span>
      </div>
    </aside>
  )
}
