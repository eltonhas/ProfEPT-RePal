import { CampoOpcao } from '../ui/CampoOpcao'
import { AjudaEixo } from './AjudaEixo'
import type { CampoDeOpcao, CampoSimNao, Eixo } from '../../data/eixos'
import type { RascunhoAtividade } from '../../types/atividade'

type Props = {
  eixo: Eixo
  dados: RascunhoAtividade
  aoEscolherOpcao: (campo: CampoDeOpcao, valor: string) => void
  aoEscolherSimNao: (campo: CampoSimNao, valor: boolean) => void
}

/** Um eixo: título, ajuda e seus campos, na ordem em que data/eixos.ts os declara. */
export function GrupoEixo({ eixo, dados, aoEscolherOpcao, aoEscolherSimNao }: Props) {
  return (
    <section className="flex flex-col gap-5 border-t border-traco pt-7 first:border-t-0 first:pt-0">
      <header>
        <h2 className="text-lg font-semibold tracking-tight">{eixo.titulo}</h2>
        <div className="mt-1.5">
          <AjudaEixo texto={eixo.ajuda} />
        </div>
      </header>

      {eixo.campos.map((campo) => {
        if (campo.tipo === 'sim_nao') {
          const atual = dados[campo.campo]
          return (
            <CampoOpcao
              key={campo.campo}
              rotulo={campo.pergunta}
              opcoes={[
                { valor: 'sim', rotulo: campo.rotuloSim },
                { valor: 'nao', rotulo: campo.rotuloNao },
              ]}
              valor={atual === null ? null : atual ? 'sim' : 'nao'}
              aoMudar={(v) => aoEscolherSimNao(campo.campo, v === 'sim')}
            />
          )
        }

        // O tratamento do desvio só existe quando houve desvio. Ver PRD, RF2.
        if (campo.somenteComDesvio && dados.e5_desvio !== true) return null

        return (
          <CampoOpcao
            key={campo.campo}
            rotulo={campo.pergunta}
            opcoes={campo.opcoes}
            valor={dados[campo.campo]}
            aoMudar={(v) => aoEscolherOpcao(campo.campo, v)}
          />
        )
      })}
    </section>
  )
}
