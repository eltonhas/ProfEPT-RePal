import { useEffect, useState } from 'react'
import { Aviso } from '../components/ui/Aviso'
import { Titulo } from '../components/ui/Titulo'
import { Pagina } from '../components/ui/Pagina'
import { BarraDistribuicao } from '../components/ui/BarraDistribuicao'
import { Botao } from '../components/ui/Botao'
import { CampoTexto } from '../components/ui/CampoTexto'
import { Carregando } from '../components/ui/Carregando'
import { Assinatura } from '../components/dominio/Assinatura'
import { Cabecalho } from '../components/dominio/Cabecalho'
import { DistribuicaoPergunta } from '../components/dominio/DistribuicaoPergunta'
import { DIMENSOES } from '../data/dimensoes'
import { EIXOS } from '../data/eixos'
import { ESCALA_INDUSTRIAL, ESCALA_PERGUNTA } from '../data/opcoes'
import { obterExportacao } from '../services/exportacao'
import { obterRetornoPeriodo } from '../services/periodo'
import { sair } from '../services/auth'
import { hojeEmISO } from '../utils/formato'
import { baixarCsv, montarCsv } from '../utils/csv'
import { cabecalhoDaPlanilha, linhaDaPlanilha, nomeDoArquivo } from '../utils/planilha'
import { semestreDe } from '../utils/periodo'
import type { RetornoPeriodo as Retorno } from '../types/periodo'

type Estado =
  | { fase: 'carregando' }
  | { fase: 'erro' }
  | { fase: 'pronta'; retorno: Retorno }

const SIM_NAO = (sim: string, nao: string) => [
  { valor: 'true', rotulo: sim },
  { valor: 'false', rotulo: nao },
]

export function RetornoPeriodo() {
  const semestre = semestreDe(hojeEmISO())
  const [inicio, setInicio] = useState(semestre.inicio)
  const [fim, setFim] = useState(semestre.fim)
  const [consulta, setConsulta] = useState(semestre)
  const [estado, setEstado] = useState<Estado>({ fase: 'carregando' })

  // O estado de carregando é posto por quem dispara a consulta — aqui no valor
  // inicial e no envio do formulário —, e não dentro do efeito: setState no
  // corpo de um efeito provoca renderização em cascata.
  useEffect(() => {
    let ativo = true

    void obterRetornoPeriodo(consulta.inicio, consulta.fim).then((retorno) => {
      if (!ativo) return
      setEstado(retorno === null ? { fase: 'erro' } : { fase: 'pronta', retorno })
    })

    return () => {
      ativo = false
    }
  }, [consulta])

  return (
    <>
      <Cabecalho aoSair={() => void sair()} />
      <Pagina>
        <Titulo>Retorno do período</Titulo>

        <form
          className="mt-6 flex flex-wrap items-end gap-4 border-y border-traco py-5"
          onSubmit={(e) => {
            e.preventDefault()
            setEstado({ fase: 'carregando' })
            setConsulta({ inicio, fim })
          }}
        >
          <div className="w-44">
            <CampoTexto rotulo="De" tipo="date" valor={inicio} aoMudar={setInicio} />
          </div>
          <div className="w-44">
            <CampoTexto rotulo="Até" tipo="date" valor={fim} aoMudar={setFim} />
          </div>
          <Botao variante="secundario" type="submit" disabled={inicio > fim}>
            Ver o período
          </Botao>
        </form>

        {estado.fase === 'carregando' && <Carregando texto="Reunindo o período" />}

        {estado.fase === 'erro' && (
          <div className="pt-8">
            <Aviso tom="alerta" titulo="Não foi possível carregar">
              O retorno não chegou. Pode ser a conexão, ou as datas podem estar fora de ordem.
            </Aviso>
          </div>
        )}

        {estado.fase === 'pronta' && <Conteudo retorno={estado.retorno} />}

        <Assinatura />
      </Pagina>
    </>
  )
}

function Conteudo({ retorno }: { retorno: Retorno }) {
  if (retorno.total_atividades === 0) {
    return (
      <div className="max-w-nota pt-10">
        <p className="prosa text-base">
          Nenhuma atividade registrada nesse intervalo. Mude as datas acima, ou registre uma
          atividade para começar o período.
        </p>
      </div>
    )
  }

  const total = retorno.total_atividades
  const comDesvio = retorno.eixos['e5_desvio']?.['true'] ?? 0

  return (
    <div className="pt-8">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <Resumo retorno={retorno} />
        <Exportar inicio={retorno.inicio} fim={retorno.fim} />
      </div>

      <div className="mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-2">
        {EIXOS.map((eixo) => (
          <section key={eixo.numero}>
            <h2 className="mb-4 text-base font-semibold">{eixo.titulo}</h2>
            <div className="space-y-6">
              {eixo.campos.map((campo) => {
                // O tratamento do desvio só foi perguntado onde houve desvio, e
                // por isso é contado sobre essas atividades, não sobre o período
                // inteiro. Sem desvio nenhum, o bloco não aparece.
                const base = campo.tipo === 'opcao' && campo.somenteComDesvio ? comDesvio : total
                if (base === 0) return null

                return (
                  <DistribuicaoPergunta
                    key={campo.campo}
                    pergunta={campo.pergunta}
                    opcoes={
                      campo.tipo === 'opcao'
                        ? campo.opcoes
                        : SIM_NAO(campo.rotuloSim, campo.rotuloNao)
                    }
                    contagens={retorno.eixos[campo.campo]}
                    total={base}
                  />
                )
              })}
            </div>
          </section>
        ))}

        <section>
          <h2 className="mb-4 text-base font-semibold">A escala industrial</h2>
          <DistribuicaoPergunta
            pergunta={ESCALA_PERGUNTA}
            opcoes={ESCALA_INDUSTRIAL}
            contagens={retorno.eixos['escala_industrial']}
            total={total}
          />
        </section>
      </div>

      <Dimensoes retorno={retorno} />
      <Discussao retorno={retorno} />
      <Abertas abertas={retorno.abertas} />
    </div>
  )
}

/** Quantas atividades entraram, e quantas ainda não têm respostas suficientes. */
function Resumo({ retorno }: { retorno: Retorno }) {
  const { total_atividades: total, atividades_na_base: base, atividades_aguardando: espera } = retorno

  return (
    <div className="max-w-prosa">
      {/* Frase de estado, não bloco de prosa: justificar duas linhas curtas só
          abriria vãos entre as palavras. */}
      <p className="text-base">
        {total === 1 ? '1 atividade registrada' : `${total} atividades registradas`} no período.
        {' '}
        {espera === 0
          ? 'Todas já têm respostas da turma.'
          : `${base === 0 ? 'Nenhuma' : base} com respostas da turma, ${espera} aguardando.`}
      </p>
      {espera > 0 && (
        <p className="prosa mt-2 text-sm text-tinta-media">
          O que a turma relatou — a discussão e as respostas abertas — vem só das atividades que
          já receberam respostas. O que você registrou aparece de todas.
        </p>
      )}
    </div>
  )
}

/*
  A exportação busca os dados de novo, e não reaproveita o retorno já na tela: a
  planilha é por atividade, o retorno é do período inteiro. São dois recortes
  diferentes do mesmo período, e montar um a partir do outro não dá.
*/
function Exportar({ inicio, fim }: { inicio: string; fim: string }) {
  const [estado, setEstado] = useState<'parado' | 'montando' | 'falhou'>('parado')

  async function exportar() {
    setEstado('montando')
    const linhas = await obterExportacao(inicio, fim)
    if (linhas === null) {
      setEstado('falhou')
      return
    }
    baixarCsv(
      nomeDoArquivo(inicio, fim),
      montarCsv(cabecalhoDaPlanilha(), linhas.map(linhaDaPlanilha)),
    )
    setEstado('parado')
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <Botao variante="secundario" onClick={() => void exportar()} disabled={estado === 'montando'}>
        {estado === 'montando' ? 'Montando a planilha' : 'Exportar em CSV'}
      </Botao>
      {estado === 'falhou' && (
        <p className="text-sm text-alerta">A planilha não foi montada. Tente de novo.</p>
      )}
    </div>
  )
}

function Dimensoes({ retorno }: { retorno: Retorno }) {
  const ausentes = DIMENSOES.filter((d) => retorno.dimensoes_ausentes.includes(d.indice))
  const marcadas = DIMENSOES.filter((d) => !retorno.dimensoes_ausentes.includes(d.indice))

  return (
    <section className="mt-14 border-t border-traco pt-8">
      <h2 className="text-base font-semibold">As dimensões formativas</h2>

      <div className="mt-5 grid gap-x-12 gap-y-8 sm:grid-cols-2">
        <div>
          <p className="mb-3 text-sm text-tinta-media">
            Marcadas, e em quantas atividades
          </p>
          <ul className="space-y-1.5 text-base">
            {marcadas.map((d) => (
              <li key={d.indice} className="flex items-baseline justify-between gap-4">
                <span>{d.rotulo}</span>
                <span className="shrink-0 tabular-nums text-tinta-media">
                  {retorno.dimensoes[String(d.indice)] ?? 0}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/*
          As nunca marcadas vêm em bloco próprio, com borda, porque é o dado que
          o docente não consegue ver atividade por atividade: a ausência só
          aparece no conjunto. Sem cor de alerta e sem nenhuma palavra sobre o
          que fazer a respeito — o bloco informa, não corrige.
        */}
        {ausentes.length > 0 && (
          <div className="rounded border border-traco bg-superficie p-5">
            <p className="mb-3 text-sm text-tinta-media">
              Nenhuma atividade do período marcou
            </p>
            <ul className="space-y-1.5 text-base">
              {ausentes.map((d) => (
                <li key={d.indice}>{d.rotulo}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}

function Discussao({ retorno }: { retorno: Retorno }) {
  const { base, previstas, relatadas } = retorno.discussao
  if (base === 0) return null

  return (
    <section className="mt-14 border-t border-traco pt-8">
      <h2 className="text-base font-semibold">A discussão dos resultados</h2>
      <p className="mt-2 max-w-prosa text-sm text-tinta-media">
        Entre as {base === 1 ? 'única atividade' : `${base} atividades`} com respostas da turma.
      </p>
      <div className="mt-5 max-w-formulario space-y-3 text-base">
        <BarraDistribuicao rotulo="Você registrou que houve discussão coletiva" valor={previstas} total={base} />
        <BarraDistribuicao rotulo="A turma relatou que comparou e discutiu" valor={relatadas} total={base} />
      </div>
      <p className="prosa mt-4 max-w-prosa text-sm text-tinta-media">
        Uma atividade entra na segunda linha quando metade ou mais das respostas marcou que a
        turma comparou os resultados e discutiu.
      </p>
    </section>
  )
}

function Abertas({ abertas }: { abertas: string[] }) {
  if (abertas.length === 0) return null

  return (
    <section className="mt-14 border-t border-traco pt-8">
      <h2 className="text-base font-semibold">Para que serviu esta prática</h2>
      <p className="mt-2 text-sm text-tinta-media">
        Nas palavras da turma, em ordem aleatória.
      </p>
      <ul className="mt-5 max-w-prosa space-y-3">
        {abertas.map((texto, i) => (
          <li key={i} className="prosa border-l-2 border-traco pl-4 text-base">
            {texto}
          </li>
        ))}
      </ul>
    </section>
  )
}
