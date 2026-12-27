import { useNavigate } from 'react-router-dom'


export default function ResumoCarrinho({ subtotal, total, formatarPreco }) {
  const navigate = useNavigate()

  return (
    <aside
      className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-cream-soft/95 px-4 py-3 backdrop-blur-sm sm:static sm:z-auto sm:flex-col sm:items-stretch sm:gap-0 sm:rounded-md sm:border sm:border-line sm:bg-cream-soft sm:p-7 sm:shadow-none lg:sticky lg:top-24"
      aria-label="Resumo da sacola"
    >
      {/* Mobile: total compacto à esquerda, botão à direita */}
      <div className="sm:hidden">
        <p className="font-body text-[10px] uppercase tracking-[0.12em] text-coffee-faint">
          Total
        </p>
        <p className="font-display text-lg font-semibold leading-none text-forest">
          {formatarPreco(total)}
        </p>
      </div>

      <div className="hidden sm:block">
        <h2 className="font-display text-xl font-normal text-coffee sm:text-2xl">
          Resumo da sacola
        </h2>

        <dl className="mt-4 flex flex-col gap-3 sm:mt-7 sm:gap-4">
          <div className="border-t border-line pt-4">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="font-body text-base font-semibold text-coffee">
                Total
              </dt>
              <dd className="font-display text-2xl font-semibold text-forest">
                {formatarPreco(total)}
              </dd>
            </div>
          </div>
        </dl>
      </div>

      <button
        type="button"
        onClick={() => navigate('/checkout')}
        className="anel-foco-claro flex-1 rounded-full bg-forest px-4 py-2.5 font-body text-[11px] font-semibold uppercase tracking-[0.14em] text-cream-soft shadow-md transition-colors duration-150 ease-[var(--ease-cozy)] hover:bg-forest-soft hover:shadow-lg sm:mt-7 sm:w-full sm:flex-none sm:rounded-sm sm:py-4 sm:text-xs sm:tracking-[0.2em]"
      >
        Finalizar compra
      </button>

      <p className="mt-4 hidden text-center font-body text-2xs font-normal text-coffee-faint sm:block">
        Subtotal de {formatarPreco(subtotal)}.
      </p>
    </aside>
  )
}
