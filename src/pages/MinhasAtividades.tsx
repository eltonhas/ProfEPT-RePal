import { useEffect, useState } from 'react'
import { Aviso } from '../components/ui/Aviso'
import { Titulo } from '../components/ui/Titulo'
import { Pagina } from '../components/ui/Pagina'
import { Botao } from '../components/ui/Botao'
import { BotaoLink } from '../components/ui/BotaoLink'
import { Carregando } from '../components/ui/Carregando'
import { Assinatura } from '../components/dominio/Assinatura'
import { Cabecalho } from '../components/dominio/Cabecalho'
import { LinhaAtividade } from '../components/dominio/LinhaAtividade'
import { listarAtividades } from '../services/atividades'
import { sair } from '../services/auth'
import type { AtividadeListada } from '../types/atividade'

type Lista =
  | { fase: 'carregando' }
  | { fase: 'erro' }
  | { fase: 'pronta'; atividades: AtividadeListada[] }

export function MinhasAtividades() {
  const [lista, setLista] = useState<Lista>({ fase: 'carregando' })
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    let ativo = true

    void listarAtividades().then((atividades) => {
      if (!ativo) return
      setLista(atividades === null ? { fase: 'erro' } : { fase: 'pronta', atividades })
    })

    // Se o docente sair da tela antes da resposta chegar, não há estado para
    // atualizar: o componente já saiu.
    return () => {
      ativo = false
    }
  }, [tentativa])

  function tentarDeNovo() {
    setLista({ fase: 'carregando' })
    setTentativa((n) => n + 1)
  }

  const vazia = lista.fase === 'pronta' && lista.atividades.length === 0

  return (
    <>
      <Cabecalho aoSair={() => void sair()} />
      <Pagina>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Titulo>Minhas atividades</Titulo>
          {!vazia && <BotaoLink para="/atividade/nova">Registrar atividade</BotaoLink>}
        </div>

        <div className="mt-8 border-t border-traco">
          {lista.fase === 'carregando' && <Carregando texto="Buscando suas atividades" />}

          {lista.fase === 'erro' && (
            <div className="flex flex-col items-start gap-4 pt-8">
              <Aviso tom="alerta" titulo="Não foi possível carregar">
                A lista não chegou. Pode ser a conexão.
              </Aviso>
              <Botao variante="secundario" onClick={tentarDeNovo}>
                Tentar de novo
              </Botao>
            </div>
          )}

          {vazia && <PrimeiraAtividade />}

          {lista.fase === 'pronta' && lista.atividades.length > 0 && (
            <ul>
              {lista.atividades.map((a) => (
                <LinhaAtividade key={a.id} atividade={a} />
              ))}
            </ul>
          )}
        </div>

        <Assinatura />
      </Pagina>
    </>
  )
}

/** Estado vazio: explica o que o app faz e oferece um caminho só. */
function PrimeiraAtividade() {
  return (
    <div className="max-w-nota pt-10">
      <p className="prosa text-base">
        Depois de uma aula no laboratório, o registro leva menos de dois minutos. O RePAL
        gera um link para a turma responder cinco perguntas, no celular, sem se identificar.
      </p>
      <p className="prosa mt-4 text-base text-tinta-media">
        Você vê o que a turma relatou ao lado do que registrou, e o conjunto vai formando o
        acervo do campus.
      </p>
      <BotaoLink para="/atividade/nova" className="mt-7">
        Registrar a primeira atividade
      </BotaoLink>
    </div>
  )
}
