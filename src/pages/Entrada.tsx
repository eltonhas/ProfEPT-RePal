import { useState } from 'react'
import { Aviso } from '../components/ui/Aviso'
import { Botao } from '../components/ui/Botao'
import { CampoTexto } from '../components/ui/CampoTexto'
import { Carregando } from '../components/ui/Carregando'
import { Assinatura } from '../components/dominio/Assinatura'
import { Marca } from '../components/dominio/Marca'
import { useSessao } from '../components/dominio/Sessao'
import { enviarLinkMagico, type ResultadoEnvio } from '../services/auth'
import { MinhasAtividades } from './MinhasAtividades'

export function Entrada() {
  const { sessao, carregando } = useSessao()

  if (carregando) return <Carregando texto="Verificando a sessão" />
  return sessao ? <MinhasAtividades /> : <Acesso />
}

type Envio = { fase: 'parado' | 'enviando' } | { fase: 'terminado'; resultado: ResultadoEnvio }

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
    <main className="mx-auto max-w-formulario px-6 sm:px-10 pt-20 pb-16">
      <h1>
        <Marca tamanho="grande" />
        <span className="mt-4 block text-lg text-tinta-media">
          Registro Pedagógico de Atividades Laboratoriais
        </span>
      </h1>
      <p className="prosa mt-6 max-w-nota text-base text-tinta-media">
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
                {recusa.detalhe && <p className="mt-2 text-xs opacity-70">{recusa.detalhe}</p>}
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
