import { Link, NavLink } from 'react-router-dom'
import { Marca } from './Marca'

const DESTINOS = [
  { para: '/', rotulo: 'Atividades' },
  { para: '/periodo', rotulo: 'Período' },
  { para: '/acervo', rotulo: 'Acervo' },
]

/*
  A marca leva à tela inicial, como se espera de uma logo em qualquer site.
  Quem está autenticado cai na lista de atividades; quem não está, na tela de
  acesso — é a mesma rota.

  A tela do estudante não tem este cabeçalho: ela usa a marca solta, sem link,
  porque não há para onde ela possa ir.
*/
export function Cabecalho({ aoSair }: { aoSair: () => void }) {
  return (
    <header className="border-b border-traco bg-superficie">
      <div className="mx-auto flex max-w-[900px] flex-wrap items-center gap-x-6 gap-y-2 px-6 py-4">
        <Link to="/" aria-label="Início">
          <Marca />
        </Link>
        <nav className="flex flex-1 flex-wrap items-center gap-x-5 gap-y-1 text-sm">
          {DESTINOS.map(({ para, rotulo }) => (
            <NavLink
              key={para}
              to={para}
              end={para === '/'}
              className={({ isActive }) =>
                isActive
                  ? 'font-medium text-tinta underline decoration-2 underline-offset-[6px]'
                  : 'text-tinta-media hover:text-tinta'
              }
            >
              {rotulo}
            </NavLink>
          ))}
        </nav>
        <button
          type="button"
          onClick={aoSair}
          className="text-sm text-tinta-media underline underline-offset-4 hover:text-tinta"
        >
          Sair
        </button>
      </div>
    </header>
  )
}
