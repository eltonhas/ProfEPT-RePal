import { Link } from 'react-router-dom'
import { Sanfona } from '../components/ui/Sanfona'
import { Titulo } from '../components/ui/Titulo'
import { Pagina } from '../components/ui/Pagina'
import { AssinaturaSemLink } from '../components/dominio/Assinatura'
import { Marca } from '../components/dominio/Marca'
import { EIXOS } from '../data/eixos'
import {
  ABERTURA,
  DISSERTACAO,
  EIXOS_DEPOIS,
  FECHAMENTO,
  ORIGEM,
  SOBRE_OS_EIXOS,
  type Bloco,
} from '../data/deOndeVemIsto'

/*
  A seção "De onde vem isto", tela T8.

  Rota pública: abre sem sessão. Quem avalia se adota o produto, em outro
  campus, precisa poder ler antes de ter conta.

  Alcançável pela assinatura do rodapé, e não pela navegação do topo. Quem quer
  entender vai até lá; quem quer registrar não tropeça nela. A tela do
  estudante não tem este link, e não pode ganhar: o texto explica o que o
  aplicativo observa, e lido antes de responder enviesaria a resposta. Por isso
  a T4 repete o texto institucional em vez de usar o componente Assinatura.

  O cabeçalho aqui é só a marca. A navegação normal leva a telas protegidas, e
  quem chega sem sessão não tem o que fazer com ela.

  Tudo em sanfona, fechado, menos o primeiro: a página é consultada por quem
  chega com uma dúvida só, e uma lista de títulos responde mais rápido que
  quatro telas de texto corrido.
*/
export function DeOndeVemIsto() {
  return (
    <>
      <header className="border-b border-traco bg-superficie">
        <div className="mx-auto flex max-w-pagina px-6 py-4 sm:px-10">
          <Link to="/" className="rounded">
            <Marca />
          </Link>
        </div>
      </header>

      <Pagina>
        <Titulo>De onde vem isto</Titulo>
        <p className="mt-2 max-w-prosa text-base text-tinta-media">
          O que o RePAL faz, o que ele não faz, e de que pesquisa ele saiu.
        </p>

        <div className="mt-8 max-w-prosa border-b border-traco">
          {ABERTURA.map((bloco, i) => (
            <Sanfona key={bloco.titulo} titulo={bloco.titulo} aberta={i === 0}>
              <Paragrafos bloco={bloco} />
            </Sanfona>
          ))}

          <Sanfona titulo="As cinco coisas que o registro observa">
            <ol className="space-y-4">
              {EIXOS.map((eixo) => (
                <li key={eixo.numero} className="prosa text-base">
                  <strong className="font-medium">
                    {eixo.numero}. {eixo.titulo}
                  </strong>{' '}
                  — {SOBRE_OS_EIXOS[eixo.numero]}
                </li>
              ))}
            </ol>
            {EIXOS_DEPOIS.map((linha) => (
              <p key={linha} className="prosa mt-4 text-base">
                {linha}
              </p>
            ))}
          </Sanfona>

          {FECHAMENTO.map((bloco) => (
            <Sanfona key={bloco.titulo} titulo={bloco.titulo}>
              <Paragrafos bloco={bloco} />
            </Sanfona>
          ))}

          <Sanfona titulo={ORIGEM.titulo}>
            <p className="prosa text-base">{ORIGEM.paragrafos[0]}</p>

            <div className="my-4 border-l-2 border-margem pl-4">
              <p className="text-base font-medium">{DISSERTACAO.titulo}</p>
              <p className="mt-1 text-sm text-tinta-media">{DISSERTACAO.programa}</p>
              <p className="text-sm text-tinta-media">{DISSERTACAO.instituicao}</p>
            </div>

            {ORIGEM.paragrafos.slice(1).map((p) => (
              <p key={p} className="prosa mt-3 text-base">
                {p}
              </p>
            ))}

            {/* Enquanto o endereço estiver vazio, nada é prometido sobre onde achar. */}
            {DISSERTACAO.endereco && (
              <p className="mt-4 text-base">
                <a
                  href={DISSERTACAO.endereco}
                  className="underline underline-offset-4"
                  rel="noreferrer"
                >
                  Ler a dissertação completa
                </a>
              </p>
            )}
          </Sanfona>
        </div>

        {/* Sem link: esta é a própria seção. */}
        <AssinaturaSemLink />
      </Pagina>
    </>
  )
}

function Paragrafos({ bloco }: { bloco: Bloco }) {
  return (
    <>
      {bloco.paragrafos.map((p, i) => (
        <p key={p} className={`prosa text-base${i > 0 ? ' mt-3' : ''}`}>
          {p}
        </p>
      ))}
    </>
  )
}
