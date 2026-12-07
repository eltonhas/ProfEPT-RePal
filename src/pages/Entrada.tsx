import { useState } from 'react'
import { Aviso } from '../components/ui/Aviso'
import { Botao } from '../components/ui/Botao'
import { BotaoLink } from '../components/ui/BotaoLink'
import { CampoTexto } from '../components/ui/CampoTexto'
import { Carregando } from '../components/ui/Carregando'
import { Assinatura } from '../components/dominio/Assinatura'
import { Cabecalho } from '../components/dominio/Cabecalho'
import { Marca } from '../components/dominio/Marca'
import { useSessao } from '../components/dominio/Sessao'
import { enviarLinkMagico, sair, type ResultadoEnvio } from '../services/auth'

type Envio = { fase: 'parado' | 'enviando' } | { fase: 'terminado'; resultado: ResultadoEnvio }

export function Entrada() {
  const { sessao, carregando } = useSessao()

  if (carregando) return <Carregando texto="Verificando a sessão" />
  return sessao ? <MinhasAtividades /> : <Acesso />
}

function Acesso() {
  const [email, setEmail] = useState('')
  const [envio, setEnvio] = useState<Envio>({ fase: 'parado' })

  async function enviar(evento: React.FormEvent) {
    evento.preventDefault()
    setEnvio({ fase: 'enviando' })
    setEnvio({ fase: 'terminado', resultado: await enviarLinkMagico(email) })
  }

  const recusa = envio.fase === 'terminado' && !envio.resultado.ok ? envio.resultado : null
  const enviado = envio.fase === 'terminado' && envio.resultado.ok

  return (
    <main className="mx-auto max-w-[34rem] px-6 pt-20 pb-16">
      <h1>
        <Marca tamanho="grande" />
        <span className="mt-4 block text-lg text-tinta-media">
          Registro Pedagógico de Atividades Laboratoriais
        </span>
      </h1>
      <p className="mt-6 max-w-[46ch] text-base text-tinta-media">
        Registre como a atividade de laboratório foi organizada e ouça o que a turma
        percebeu dela. O registro fica com você e alimenta o acervo do campus.
      </p>

      <div className="mt-10 border-t border-traco pt-8">
        {enviado ? (
          <Aviso titulo="Link enviado">
            Procure a mensagem para <strong className="font-medium">{email}</strong> e abra o
            link neste mesmo navegador: é aqui que fica guardada a chave que completa a
            entrada.
          </Aviso>
        ) : (
          <form onSubmit={enviar} className="flex flex-col gap-5">
            <CampoTexto
              rotulo="E-mail institucional"
              tipo="email"
              valor={email}
              aoMudar={setEmail}
              ajuda="Você recebe um link de acesso. Não há senha."
              placeholder="nome@ifs.edu.br"
              autoComplete="email"
              obrigatorio
            />
            {recusa && (
              <Aviso tom="alerta" titulo="O link não foi enviado">
                <p>{recusa.motivo}</p>
                {recusa.detalhe && (
                  <p className="mt-2 text-xs opacity-70">{recusa.detalhe}</p>
                )}
              </Aviso>
            )}
            <Botao type="submit" disabled={envio.fase === 'enviando'} className="self-start">
              {envio.fase === 'enviando' ? 'Enviando' : 'Receber link de acesso'}
            </Botao>
          </form>
        )}
      </div>

      <Assinatura />
    </main>
  )
}

function MinhasAtividades() {
  return (
    <>
      <Cabecalho aoSair={() => void sair()} />
      <main className="mx-auto max-w-[900px] px-6 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-xl font-semibold tracking-tight">Minhas atividades</h1>
          <BotaoLink para="/atividade/nova">Registrar atividade</BotaoLink>
        </div>

        <div className="mt-8 border-t border-traco pt-8">
          <Aviso>
            A lista de atividades ainda não foi construída. Ver bloco 2 do{' '}
            <code>tasks.md</code>.
          </Aviso>
        </div>

        <Assinatura />
      </main>
    </>
  )
}
