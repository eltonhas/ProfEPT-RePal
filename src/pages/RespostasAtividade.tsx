import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Aviso } from '../components/ui/Aviso'
import { Titulo } from '../components/ui/Titulo'
import { Pagina } from '../components/ui/Pagina'
import { Botao } from '../components/ui/Botao'
import { BotaoLink } from '../components/ui/BotaoLink'
import { Carregando } from '../components/ui/Carregando'
import { Assinatura } from '../components/dominio/Assinatura'
import { Cabecalho } from '../components/dominio/Cabecalho'
import { ComparacaoConversa } from '../components/dominio/ComparacaoConversa'
import { ComparacaoLinha } from '../components/dominio/ComparacaoLinha'
import { TaxaResposta } from '../components/dominio/TaxaResposta'
import { rotuloDoEixo } from '../data/eixos'
import { Q1_DECISAO, Q2_RESULTADOS, Q4_DESVIO } from '../data/opcoes'
import {
  contarRespostas,
  encerrarColeta,
  excluirAtividade,
  obterAtividade,
} from '../services/atividades'
import { obterAgregado } from '../services/respostas'
import { sair } from '../services/auth'
import type { Atividade } from '../types/atividade'
import type { Agregado, RetornoDoAgregado } from '../types/resposta'
import { dataPorExtenso } from '../utils/formato'

type Estado =
  | { fase: 'carregando' }
  | { fase: 'nao_encontrada' }
  | { fase: 'pronta'; atividade: Atividade; respostas: number; agregado: RetornoDoAgregado | null }

export function RespostasAtividade() {
  const { id = '' } = useParams()
  const navegar = useNavigate()
  const [estado, setEstado] = useState<Estado>({ fase: 'carregando' })
  const [confirmando, setConfirmando] = useState(false)
  const [encerrando, setEncerrando] = useState(false)
  const [excluindo, setExcluindo] = useState(false)
  const [falhaAoExcluir, setFalhaAoExcluir] = useState(false)

  useEffect(() => {
    let ativo = true

    void Promise.all([obterAtividade(id), contarRespostas(id), obterAgregado(id)]).then(
      ([atividade, respostas, agregado]) => {
        if (!ativo) return
        setEstado(
          atividade
            ? { fase: 'pronta', atividade, respostas, agregado }
            : { fase: 'nao_encontrada' },
        )
      },
    )

    return () => {
      ativo = false
    }
  }, [id])

  async function encerrar() {
    if (estado.fase !== 'pronta') return
    setEncerrando(true)
    const fechou = await encerrarColeta(id)
    setEncerrando(false)
    if (!fechou) return
    setEstado({
      ...estado,
      atividade: { ...estado.atividade, respostas_abertas: false },
    })
  }

  async function excluir() {
    setExcluindo(true)
    const apagou = await excluirAtividade(id)
    if (apagou) return navegar('/', { replace: true })
    setExcluindo(false)
    setFalhaAoExcluir(true)
  }

  return (
    <>
      <Cabecalho aoSair={() => void sair()} />
      <Pagina>
        {estado.fase === 'carregando' && <Carregando texto="Buscando a atividade" />}

        {estado.fase === 'nao_encontrada' && (
          <Aviso tom="alerta" titulo="Atividade não encontrada">
            Ou ela não existe, ou foi registrada por outra pessoa.
          </Aviso>
        )}

        {estado.fase === 'pronta' && (
          <>
            <header>
              <Titulo>
                {estado.atividade.componente}
              </Titulo>
              <p className="mt-1 text-sm text-tinta-media">{estado.atividade.laboratorio}</p>
              <p className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-tinta-media">
                <span>{dataPorExtenso(estado.atividade.data)}</span>
                <TaxaResposta
                  recebidas={estado.respostas}
                  presentes={estado.atividade.n_estudantes}
                />
                <span>
                  {estado.atividade.respostas_abertas ? 'Coleta aberta' : 'Coleta encerrada'}
                </span>
              </p>
            </header>

            <div className="mt-9">
              <Confronto atividade={estado.atividade} agregado={estado.agregado} />
            </div>

            <section className="mt-10 border-t border-traco pt-7">
              <h2 className="text-base font-medium">Esta atividade</h2>

              <div className="mt-4 flex flex-wrap gap-3">
                {estado.atividade.respostas_abertas && (
                  <BotaoLink variante="secundario" para={`/atividade/${id}/link`}>
                    Ver o link da turma
                  </BotaoLink>
                )}
                <BotaoLink variante="secundario" para={`/atividade/${id}/editar`}>
                  Editar
                </BotaoLink>
                {estado.atividade.respostas_abertas && !confirmando && (
                  <Botao
                    variante="secundario"
                    onClick={() => void encerrar()}
                    disabled={encerrando}
                  >
                    {encerrando ? 'Encerrando' : 'Encerrar a coleta'}
                  </Botao>
                )}
                {!confirmando && (
                  <Botao variante="secundario" onClick={() => setConfirmando(true)}>
                    Excluir
                  </Botao>
                )}
              </div>

              {confirmando && (
                <ConfirmarExclusao
                  respostas={estado.respostas}
                  excluindo={excluindo}
                  falhou={falhaAoExcluir}
                  aoConfirmar={() => void excluir()}
                  aoDesistir={() => {
                    setConfirmando(false)
                    setFalhaAoExcluir(false)
                  }}
                />
              )}
            </section>
          </>
        )}

        <Assinatura />
      </Pagina>
    </>
  )
}

type ConfirmacaoProps = {
  respostas: number
  excluindo: boolean
  falhou: boolean
  aoConfirmar: () => void
  aoDesistir: () => void
}

/*
  A confirmação diz o que vai embora junto. As respostas da turma não são só do
  docente: foram dadas voluntariamente por pessoas que não têm como recuperá-las.
  Esconder isso atrás de um "tem certeza?" genérico seria apagar em nome de
  alguém sem contar o que estava sendo apagado.
*/
function ConfirmarExclusao({
  respostas,
  excluindo,
  falhou,
  aoConfirmar,
  aoDesistir,
}: ConfirmacaoProps) {
  return (
    <div className="mt-5 max-w-nota rounded border border-traco bg-superficie p-5">
      <p className="text-base font-medium">Excluir esta atividade?</p>
      <p className="prosa mt-2 text-sm text-tinta-media">
        {respostas > 0
          ? `O registro sai do seu histórico e do acervo do campus, e as ${respostas} respostas da turma são apagadas junto. Não dá para desfazer.`
          : 'O registro sai do seu histórico e do acervo do campus. Não dá para desfazer.'}
      </p>

      {falhou && (
        <div className="mt-4">
          <Aviso tom="alerta">A exclusão não foi concluída. Pode ser a conexão.</Aviso>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        <Botao onClick={aoConfirmar} disabled={excluindo}>
          {excluindo ? 'Excluindo' : 'Excluir definitivamente'}
        </Botao>
        <Botao variante="secundario" onClick={aoDesistir} disabled={excluindo}>
          Cancelar
        </Botao>
      </div>
    </div>
  )
}

const MINIMO = 3

function Confronto({
  atividade,
  agregado,
}: {
  atividade: Atividade
  agregado: RetornoDoAgregado | null
}) {
  if (agregado === null) {
    return (
      <Aviso tom="alerta" titulo="As respostas não foram carregadas">
        Pode ser a conexão. Recarregue a página para tentar de novo.
      </Aviso>
    )
  }

  /*
    Abaixo de três respostas a tela não exibe dado nenhum, nem parcial. Quem
    corta é o banco, que devolve só o total: a tela não tem o que esconder
    porque nunca recebeu. Ver PRD, requisito 6.
  */
  if (!agregado.liberado) {
    return (
      <Aviso titulo="Aguardando mais respostas">
        <p>
          {agregado.total === 0
            ? 'Nenhuma resposta chegou ainda.'
            : agregado.total === 1
              ? 'Uma resposta chegou.'
              : `${agregado.total} respostas chegaram.`}{' '}
          A turma precisa de {MINIMO} para que o conjunto apareça aqui. Com menos que isso,
          uma resposta poderia ser isolada das outras.
        </p>
      </Aviso>
    )
  }

  return (
    <>
      <h2 className="text-lg font-semibold tracking-tight">O registro e o relato, lado a lado</h2>

      <div className="mt-5">
        <ComparacaoLinha
          tema="Quem decidiu como fazer"
          registrei={`Roteiro: ${rotuloDoEixo('e4_roteiro', atividade.e4_roteiro).toLowerCase()}`}
          relatou={contagens(Q1_DECISAO, agregado.q1)}
        />
        <ComparacaoLinha
          tema="O que a turma fez com os resultados"
          registrei={`Discussão coletiva dos resultados: ${rotuloDoEixo('e5_discussao', atividade.e5_discussao).toLowerCase()}`}
          relatou={contagens(Q2_RESULTADOS, agregado.q2)}
        />
        <ComparacaoConversa
          marcadasPeloDocente={atividade.dimensoes}
          agregado={agregado}
        />
        <ComparacaoLinha
          tema="O resultado fora do esperado"
          registrei={
            atividade.e5_desvio
              ? `Houve desvio. Tratamento: ${rotuloDoEixo('e5_tratamento', atividade.e5_tratamento).toLowerCase()}`
              : 'Não houve resultado fora do esperado'
          }
          relatou={contagens(Q4_DESVIO, agregado.q4)}
        />
      </div>

      <RespostasAbertas textos={agregado.abertas} />
    </>
  )
}

/** Todas as opções da pergunta, com a contagem de cada uma, inclusive as zeradas. */
function contagens<T extends string>(
  opcoes: readonly { valor: T; rotulo: string }[],
  contadas: Partial<Record<T, number>>,
): { rotulo: string; quantidade: number }[] {
  return opcoes.map((o) => ({ rotulo: o.rotulo, quantidade: contadas[o.valor] ?? 0 }))
}

/*
  A ordem vem embaralhada do banco, e não daqui: assim nem a sequência de
  chegada fica insinuada, que é por onde alguém poderia tentar adivinhar quem
  respondeu o quê.
*/
function RespostasAbertas({ textos }: { textos: Agregado['abertas'] }) {
  if (textos.length === 0) return null

  return (
    <section className="border-t border-traco py-7">
      <h3 className="text-base font-medium">
        Para que serviu esta prática, nas palavras da turma
      </h3>
      <ul className="mt-4 flex flex-col gap-4">
        {textos.map((texto, i) => (
          <li key={i} className="prosa border-l-2 border-traco pl-4 text-base">
            {texto}
          </li>
        ))}
      </ul>
    </section>
  )
}
