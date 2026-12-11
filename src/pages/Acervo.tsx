import { useEffect, useState } from 'react'
import { Aviso } from '../components/ui/Aviso'
import { Botao } from '../components/ui/Botao'
import { CampoSelecao } from '../components/ui/CampoSelecao'
import { CampoTexto } from '../components/ui/CampoTexto'
import { Carregando } from '../components/ui/Carregando'
import { Assinatura } from '../components/dominio/Assinatura'
import { Cabecalho } from '../components/dominio/Cabecalho'
import { DIMENSOES } from '../data/dimensoes'
import { LABORATORIOS } from '../data/opcoes'
import { consultarAcervo } from '../services/acervo'
import { sair } from '../services/auth'
import { dataPorExtenso } from '../utils/formato'
import { configuracaoLegivel } from '../utils/rotulos'
import type { FiltrosAcervo, ItemAcervo } from '../types/acervo'
import type { IndiceDimensao } from '../types/atividade'

type Estado =
  | { fase: 'carregando' }
  | { fase: 'erro' }
  | { fase: 'pronta'; itens: ItemAcervo[] }

const SEM_FILTRO: FiltrosAcervo = { laboratorio: null, componente: null, dimensao: null }

export function Acervo() {
  const [laboratorio, setLaboratorio] = useState('')
  const [componente, setComponente] = useState('')
  const [dimensao, setDimensao] = useState('')
  const [filtros, setFiltros] = useState<FiltrosAcervo>(SEM_FILTRO)
  const [estado, setEstado] = useState<Estado>({ fase: 'carregando' })

  useEffect(() => {
    let ativo = true

    void consultarAcervo(filtros).then((itens) => {
      if (!ativo) return
      setEstado(itens === null ? { fase: 'erro' } : { fase: 'pronta', itens })
    })

    return () => {
      ativo = false
    }
  }, [filtros])

  return (
    <>
      <Cabecalho aoSair={() => void sair()} />
      <main className="mx-auto max-w-[900px] px-6 sm:px-10 py-10">
        <h1 className="text-xl font-semibold tracking-tight">Acervo</h1>
        <p className="prosa mt-2 max-w-[60ch] text-base text-tinta-media">
          As práticas registradas no campus, por qualquer docente. O acervo mostra como cada
          uma foi conduzida, e não quem a conduziu.
        </p>

        <form
          className="mt-6 grid gap-4 border-y border-traco py-5 sm:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault()
            setEstado({ fase: 'carregando' })
            setFiltros({
              laboratorio: laboratorio || null,
              componente: componente || null,
              dimensao: dimensao ? (Number(dimensao) as IndiceDimensao) : null,
            })
          }}
        >
          <CampoSelecao
            rotulo="Laboratório"
            vazio="Todos"
            opcoes={LABORATORIOS.map((l) => ({ valor: l, rotulo: l }))}
            valor={laboratorio}
            aoMudar={setLaboratorio}
          />
          <CampoTexto
            rotulo="Componente curricular"
            valor={componente}
            aoMudar={setComponente}
          />
          <CampoSelecao
            rotulo="Dimensão formativa"
            vazio="Todas"
            opcoes={DIMENSOES.map((d) => ({ valor: String(d.indice), rotulo: d.rotulo }))}
            valor={dimensao}
            aoMudar={setDimensao}
          />
          <div className="sm:col-span-3">
            <Botao variante="secundario" type="submit">
              Buscar
            </Botao>
          </div>
        </form>

        {estado.fase === 'carregando' && <Carregando texto="Procurando no acervo" />}

        {estado.fase === 'erro' && (
          <div className="pt-8">
            <Aviso tom="alerta" titulo="Não foi possível carregar">
              O acervo não chegou. Pode ser a conexão.
            </Aviso>
          </div>
        )}

        {estado.fase === 'pronta' && estado.itens.length === 0 && (
          <p className="prosa max-w-[46ch] pt-10 text-base">
            Nenhuma prática com esses filtros. Tente tirar um deles, ou buscar por parte do
            nome do componente.
          </p>
        )}

        {estado.fase === 'pronta' && estado.itens.length > 0 && (
          <>
            <p className="pt-8 text-sm text-tinta-media">
              {estado.itens.length === 1 ? '1 prática' : `${estado.itens.length} práticas`}
            </p>
            <ul className="mt-4 space-y-4">
              {estado.itens.map((item, i) => (
                <li key={i}>
                  <Pratica item={item} />
                </li>
              ))}
            </ul>
          </>
        )}

        <Assinatura />
      </main>
    </>
  )
}

/*
  Um cartão do acervo.

  A configuração inteira fica dentro de um <details>, fechado. São dez perguntas
  por prática, e abertas de uma vez elas afogam a lista: quem chega ao acervo
  está procurando uma prática, e só depois quer saber como ela foi conduzida. O
  <details> é nativo, abre sem script e aparece na busca da página.

  As perguntas aparecem como estão no formulário de registro, na primeira pessoa
  — "Como você atuou", "Elaborado por mim". Aqui quem lê é outra pessoa, e sem
  moldura o "mim" pareceria ser o leitor. A saída foi a moldura, e não reescrever
  os enunciados em terceira pessoa: duas versões do mesmo texto divergiriam na
  primeira alteração, e aí o acervo passaria a descrever a prática com palavras
  que o docente nunca viu ao registrá-la.
*/
function Pratica({ item }: { item: ItemAcervo }) {
  const dimensoes = item.dimensoes
    .map((i) => DIMENSOES.find((d) => d.indice === i)?.rotulo)
    .filter(Boolean)

  return (
    <article className="rounded border border-traco bg-superficie p-5">
      <h2 className="text-base font-semibold">{item.componente}</h2>
      <p className="mt-1 text-sm text-tinta-media">
        {item.laboratorio} · {item.curso} · {dataPorExtenso(item.data)}
      </p>

      {item.roteiro_resumo && (
        <p className="prosa mt-3 max-w-[60ch] text-base">{item.roteiro_resumo}</p>
      )}

      {dimensoes.length > 0 && (
        <p className="mt-3 text-sm">
          <span className="text-tinta-media">Dimensões formativas: </span>
          {dimensoes.join(', ')}
        </p>
      )}

      <details className="mt-4">
        <summary className="cursor-pointer text-sm text-tinta-media">
          Como a prática foi conduzida, nas respostas de quem registrou
        </summary>
        <dl className="mt-3 space-y-2 border-l-2 border-traco pl-4 text-sm">
          {configuracaoLegivel(item).map((c) => (
            <div key={c.pergunta}>
              <dt className="text-tinta-media">{c.pergunta}</dt>
              <dd>{c.resposta}</dd>
            </div>
          ))}
        </dl>
      </details>
    </article>
  )
}
