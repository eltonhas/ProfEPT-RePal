import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Aviso } from '../components/ui/Aviso'
import { Titulo } from '../components/ui/Titulo'
import { Pagina } from '../components/ui/Pagina'
import { BotaoLink } from '../components/ui/BotaoLink'
import { Carregando } from '../components/ui/Carregando'
import { CopiarLink } from '../components/ui/CopiarLink'
import { QrCode } from '../components/ui/QrCode'
import { AssinaturaSemLink } from '../components/dominio/Assinatura'
import { Cabecalho } from '../components/dominio/Cabecalho'
import { obterAtividade } from '../services/atividades'
import { sair } from '../services/auth'
import type { Atividade } from '../types/atividade'
import { codigoEmGrupos } from '../utils/codigo'
import { dataPorExtenso } from '../utils/formato'

type Estado =
  | { fase: 'carregando' }
  | { fase: 'nao_encontrada' }
  | { fase: 'pronta'; atividade: Atividade }

/** O endereço que a turma abre. Mesma origem e caminho desta página, com a rota do código. */
function linkDaTurma(codigo: string): string {
  return `${window.location.origin}${window.location.pathname}#/r/${codigo}`
}

export function LinkEstudantes() {
  const { id = '' } = useParams()
  const [estado, setEstado] = useState<Estado>({ fase: 'carregando' })

  useEffect(() => {
    let ativo = true

    void obterAtividade(id).then((atividade) => {
      if (!ativo) return
      setEstado(atividade ? { fase: 'pronta', atividade } : { fase: 'nao_encontrada' })
    })

    return () => {
      ativo = false
    }
  }, [id])

  return (
    <>
      <Cabecalho aoSair={() => void sair()} />
      <Pagina largura="formulario">
        {estado.fase === 'carregando' && <Carregando texto="Buscando a atividade" />}

        {estado.fase === 'nao_encontrada' && (
          <Aviso tom="alerta" titulo="Atividade não encontrada">
            Ou ela não existe, ou foi registrada por outra pessoa.
          </Aviso>
        )}

        {estado.fase === 'pronta' && <Acesso atividade={estado.atividade} />}

        <AssinaturaSemLink />
      </Pagina>
    </>
  )
}

function Acesso({ atividade }: { atividade: Atividade }) {
  const link = linkDaTurma(atividade.codigo_acesso)

  return (
    <>
      <header>
        <Titulo>Para a turma responder</Titulo>
        <p className="mt-1 text-sm text-tinta-media">
          {atividade.componente}, {dataPorExtenso(atividade.data)}
        </p>
      </header>

      {!atividade.respostas_abertas && (
        <div className="mt-6">
          <Aviso titulo="A coleta está encerrada">
            Este link não aceita mais respostas. Quem abri-lo vê a mesma tela de quem digitou
            um código que não existe.
          </Aviso>
        </div>
      )}

      <div className="mt-8 border-t border-traco pt-8">
        <p className="prosa max-w-nota text-base">
          Mostre o QR para a turma ou dite o código. São cinco perguntas, no celular, sem
          login e sem se identificar. Leva menos de um minuto.
        </p>
      </div>

      {/*
        O código vem antes do QR: nem toda turma tem câmera à mão, e o docente
        precisa poder ditar. Em dois grupos de quatro, que é como se lê em voz
        alta — e o app aceita o código digitado com ou sem o espaço.
      */}
      <div className="mt-8">
        <p className="text-sm text-tinta-media">Código</p>
        <p className="mt-1 font-mono text-5xl leading-none font-semibold tracking-widest tabular-nums">
          {codigoEmGrupos(atividade.codigo_acesso)}
        </p>
      </div>

      <div className="mt-8 flex flex-col items-start gap-3">
        <p className="text-sm text-tinta-media">Ou leia o QR</p>
        <QrCode texto={link} />
      </div>

      <div className="mt-8">
        <p className="mb-2 text-sm text-tinta-media">Ou envie o link</p>
        <CopiarLink link={link} />
      </div>

      <div className="mt-10 flex flex-wrap gap-3 border-t border-traco pt-6">
        <BotaoLink para={`/atividade/${atividade.id}`}>Ver a atividade</BotaoLink>
        <BotaoLink variante="secundario" para="/">
          Minhas atividades
        </BotaoLink>
      </div>
    </>
  )
}
