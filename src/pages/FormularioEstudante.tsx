import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Aviso } from '../components/ui/Aviso'
import { Botao } from '../components/ui/Botao'
import { CampoMultiplo } from '../components/ui/CampoMultiplo'
import { CampoOpcao } from '../components/ui/CampoOpcao'
import { CampoTexto } from '../components/ui/CampoTexto'
import { Carregando } from '../components/ui/Carregando'
import { TEXTO_INSTITUCIONAL } from '../components/dominio/Assinatura'
import { Marca } from '../components/dominio/Marca'
import {
  GARANTIA_DE_ANONIMATO,
  Q1_DECISAO,
  Q2_RESULTADOS,
  Q3_CONVERSA,
  Q3_NENHUMA_ROTULO,
  Q4_DESVIO,
  Q5_PERGUNTA,
} from '../data/opcoes'
import { buscarAtividadePublica, enviarResposta } from '../services/respostas'
import type { AtividadePublica } from '../types/atividade'
import type {
  ConversaNaPratica,
  DecisaoDoProcedimento,
  DestinoDosResultados,
  NovaResposta,
  TratamentoDoResultado,
} from '../types/resposta'
import { dataPorExtenso } from '../utils/formato'
import { jaRespondeu, marcarComoRespondida } from '../utils/marcaLocal'

/** "nenhuma delas" vive na mesma lista da pergunta 3, e exclui as outras. */
const NENHUMA = 'nenhuma'
const OPCOES_Q3 = [...Q3_CONVERSA, { valor: NENHUMA, rotulo: Q3_NENHUMA_ROTULO }]

type Rascunho = {
  q1: DecisaoDoProcedimento | null
  q2: DestinoDosResultados | null
  q3: string[]
  q4: TratamentoDoResultado | null
  q5: string
}

const VAZIO: Rascunho = { q1: null, q2: null, q3: [], q4: null, q5: '' }

type Estado =
  | { fase: 'carregando' }
  | { fase: 'nao_encontrada' }
  | { fase: 'ja_respondeu'; atividade: AtividadePublica }
  | { fase: 'respondendo'; atividade: AtividadePublica }
  | { fase: 'agradecendo' }

export function FormularioEstudante() {
  const { codigo = '' } = useParams()
  const [estado, setEstado] = useState<Estado>({ fase: 'carregando' })

  useEffect(() => {
    let ativo = true

    void buscarAtividadePublica(codigo).then((atividade) => {
      if (!ativo) return
      if (!atividade) return setEstado({ fase: 'nao_encontrada' })
      setEstado(
        jaRespondeu(atividade.id)
          ? { fase: 'ja_respondeu', atividade }
          : { fase: 'respondendo', atividade },
      )
    })

    return () => {
      ativo = false
    }
  }, [codigo])

  return (
    <main className="mx-auto max-w-[560px] px-5 pt-8 pb-32">
      {estado.fase === 'carregando' && <Carregando texto="Abrindo" />}

      {estado.fase === 'nao_encontrada' && <NaoEncontrada />}

      {estado.fase === 'ja_respondeu' && (
        <JaRespondeu
          atividade={estado.atividade}
          aoResponderDeNovo={() =>
            setEstado({ fase: 'respondendo', atividade: estado.atividade })
          }
        />
      )}

      {estado.fase === 'respondendo' && (
        <Perguntas
          atividade={estado.atividade}
          aoEnviar={() => setEstado({ fase: 'agradecendo' })}
        />
      )}

      {estado.fase === 'agradecendo' && <Agradecimento />}

      <Rodape />
    </main>
  )
}

/*
  Código inválido, inexistente e coleta encerrada caem todos aqui, com a mesma
  mensagem. Distinguir os casos revelaria quais códigos existem. Ver PRD,
  tratamento de falhas.
*/
function NaoEncontrada() {
  return (
    <>
      <Marca variante="simbolo" className="mb-8" />
      <h1 className="text-xl font-semibold tracking-tight">Este link não abre</h1>
      <p className="prosa mt-3 text-base text-tinta-media">
        O endereço pode estar incompleto, ou a turma já encerrou as respostas desta aula.
        Confira o código com quem passou o link.
      </p>
    </>
  )
}

function Agradecimento() {
  return (
    <>
      <Marca variante="simbolo" className="mb-8" />
      <h1 className="text-xl font-semibold tracking-tight">Respostas enviadas</h1>
      <p className="prosa mt-3 text-base text-tinta-media">
        Obrigado. O que você respondeu entra no conjunto da turma, sem o seu nome em lugar
        nenhum. Pode fechar esta página.
      </p>
    </>
  )
}

function JaRespondeu({
  atividade,
  aoResponderDeNovo,
}: {
  atividade: AtividadePublica
  aoResponderDeNovo: () => void
}) {
  return (
    <>
      <Topo atividade={atividade} />
      <div className="mt-8">
        <Aviso titulo="Você já respondeu nesta aula">
          Este aparelho já enviou respostas para esta atividade. Se foi outra pessoa, ou se
          você quer responder de novo, pode seguir.
        </Aviso>
      </div>
      <Botao variante="secundario" onClick={aoResponderDeNovo} className="mt-6">
        Responder mesmo assim
      </Botao>
    </>
  )
}

function Topo({ atividade }: { atividade: AtividadePublica }) {
  return (
    <header>
      <Marca variante="simbolo" className="mb-6" />
      <p className="text-sm text-tinta-media">
        {atividade.componente}, {atividade.laboratorio}, {dataPorExtenso(atividade.data)}
      </p>
    </header>
  )
}

function Perguntas({
  atividade,
  aoEnviar,
}: {
  atividade: AtividadePublica
  aoEnviar: () => void
}) {
  const [resp, setResp] = useState<Rascunho>(VAZIO)
  const [enviando, setEnviando] = useState(false)
  const [falhou, setFalhou] = useState(false)

  const completo = resp.q1 !== null && resp.q2 !== null && resp.q3.length > 0 && resp.q4 !== null

  /** "Nenhuma delas" apaga as outras marcações, e qualquer outra apaga ela. */
  function marcarQ3(novas: string[]) {
    const entrouNenhuma = novas.includes(NENHUMA) && !resp.q3.includes(NENHUMA)
    setResp({ ...resp, q3: entrouNenhuma ? [NENHUMA] : novas.filter((v) => v !== NENHUMA) })
  }

  async function enviar() {
    if (!completo) return
    setEnviando(true)
    setFalhou(false)

    const nenhuma = resp.q3.includes(NENHUMA)
    const resposta: NovaResposta = {
      atividade_id: atividade.id,
      q1_decisao: resp.q1 as DecisaoDoProcedimento,
      q2_resultados: resp.q2 as DestinoDosResultados,
      q3_conversa: nenhuma ? [] : (resp.q3 as ConversaNaPratica[]),
      q3_nenhuma: nenhuma,
      q4_desvio: resp.q4 as TratamentoDoResultado,
      q5_para_que: resp.q5.trim() === '' ? null : resp.q5.trim(),
    }

    const gravou = await enviarResposta(atividade.id, resposta)
    setEnviando(false)

    if (!gravou) return setFalhou(true)
    marcarComoRespondida(atividade.id)
    aoEnviar()
  }

  return (
    <>
      <Topo atividade={atividade} />

      {/* A garantia vem antes da primeira pergunta, e em corpo de leitura. Sem ela
          à vista, parte das respostas vem domesticada. Ver PRD, requisito 5. */}
      <p className="prosa mt-5 border-l-2 border-traco pl-4 text-base text-tinta-media">
        {GARANTIA_DE_ANONIMATO}
      </p>

      <div className="mt-9 flex flex-col gap-9">
        <CampoOpcao
          rotulo="Nesta prática, quem decidiu como fazer?"
          opcoes={Q1_DECISAO}
          valor={resp.q1}
          aoMudar={(v) => setResp({ ...resp, q1: v })}
        />
        <CampoOpcao
          rotulo="Depois de obter os resultados, o que a turma fez com eles?"
          opcoes={Q2_RESULTADOS}
          valor={resp.q2}
          aoMudar={(v) => setResp({ ...resp, q2: v })}
        />
        <CampoMultiplo
          rotulo="Além do procedimento em si, vocês chegaram a falar sobre alguma destas coisas?"
          ajuda="Pode marcar mais de uma."
          opcoes={OPCOES_Q3}
          valores={resp.q3}
          aoMudar={marcarQ3}
        />
        <CampoOpcao
          rotulo="Se algum resultado saiu diferente do esperado, o que a turma fez?"
          opcoes={Q4_DESVIO}
          valor={resp.q4}
          aoMudar={(v) => setResp({ ...resp, q4: v })}
        />
        <CampoTexto
          rotulo={Q5_PERGUNTA}
          ajuda="Opcional."
          linhas={4}
          valor={resp.q5}
          aoMudar={(v) => setResp({ ...resp, q5: v })}
        />
      </div>

      {falhou && (
        <div className="mt-6">
          <Aviso tom="alerta" titulo="As respostas não foram enviadas">
            Pode ser a conexão, ou a turma pode ter encerrado as respostas agora. Tente de
            novo.
          </Aviso>
        </div>
      )}

      {/* Fixo no rodapé: a lista é longa no celular e o botão precisa estar sempre à mão. */}
      <div className="fixed inset-x-0 bottom-0 border-t border-traco bg-papel/95 px-5 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-[560px] items-center gap-4">
          <Botao onClick={() => void enviar()} disabled={!completo || enviando}>
            {enviando ? 'Enviando' : 'Enviar respostas'}
          </Botao>
          {!completo && (
            <p className="text-sm text-tinta-media">Faltam as quatro primeiras perguntas.</p>
          )}
        </div>
      </div>
    </>
  )
}

/*
  Rodapé sem link nenhum, de propósito. A tela do estudante não tem navegação, e
  não leva à seção "De onde vem isto": ela explica o que o registro do docente
  observa, e quem lesse antes de responder saberia com o que a sua resposta vai
  ser confrontada. Por isso não usa o componente Assinatura.
*/
function Rodape() {
  return (
    <footer className="mt-16 border-l-2 border-margem pl-3 text-xs text-tinta-media">
      {TEXTO_INSTITUCIONAL.map((linha) => (
        <p key={linha}>{linha}</p>
      ))}
    </footer>
  )
}
