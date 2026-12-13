import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Aviso } from '../components/ui/Aviso'
import { Pagina } from '../components/ui/Pagina'
import { Titulo } from '../components/ui/Titulo'
import { BarraProgresso } from '../components/ui/BarraProgresso'
import { Botao } from '../components/ui/Botao'
import { CampoMultiplo } from '../components/ui/CampoMultiplo'
import { CampoOpcao } from '../components/ui/CampoOpcao'
import { CampoTexto } from '../components/ui/CampoTexto'
import { AssinaturaSemLink } from '../components/dominio/Assinatura'
import { Cabecalho } from '../components/dominio/Cabecalho'
import { GrupoEixo } from '../components/dominio/GrupoEixo'
import { DIMENSOES } from '../data/dimensoes'
import { EIXOS, type CampoDeOpcao, type CampoSimNao } from '../data/eixos'
import { CURSOS, ESCALA_INDUSTRIAL, ESCALA_PERGUNTA, LABORATORIOS } from '../data/opcoes'
import { criarAtividade } from '../services/atividades'
import { sair } from '../services/auth'
import type {
  EscalaIndustrial,
  IndiceDimensao,
  NovaAtividade as Atividade,
  RascunhoAtividade,
} from '../types/atividade'
import { hojeEmISO } from '../utils/formato'
import { problemaNaAtividade } from '../utils/validacao'

const TOTAL_DE_PASSOS = 4

/*
  A qual passo cada campo pertence. Serve para duas coisas: barrar o avanço
  enquanto o passo atual estiver incompleto e, no salvamento, levar o docente de
  volta ao passo onde está o problema, em vez de só dizer que algo falta.
*/
const PASSO_DO_CAMPO: Record<keyof Atividade, number> = {
  componente: 1, curso: 1, laboratorio: 1, data: 1, n_estudantes: 1,
  e1_pergunta: 2, e1_garantido: 2, e2_recorte: 2, e3_configuracao: 2,
  e3_supervisao: 2, e4_atuacao: 2, e4_roteiro: 2, e4_material: 2,
  e4_grupos: 2, e5_desvio: 2, e5_tratamento: 2, e5_discussao: 2,
  escala_industrial: 3, roteiro_resumo: 3,
  dimensoes: 4,
}

const TITULOS = [
  'Identificação',
  'Como a atividade foi organizada',
  'Escala e roteiro',
  'Dimensões formativas',
]

const OPCOES_CURSO = CURSOS.map((c) => ({ valor: c, rotulo: c }))
const OPCOES_LABORATORIO = LABORATORIOS.map((l) => ({ valor: l, rotulo: l }))
const OPCOES_DIMENSAO = DIMENSOES.map((d) => ({ valor: d.indice, rotulo: d.rotulo }))

/*
  Nada começa preenchido, fora a data de hoje. Marcar uma opção por padrão
  deixaria o registro mais rápido e falsearia o dado: o docente aceitaria a
  escolha sem reparar, e o app registraria uma decisão que ninguém tomou.
*/
function rascunhoVazio(): RascunhoAtividade {
  return {
    componente: '', curso: null, laboratorio: null, data: hojeEmISO(), n_estudantes: null,
    e1_pergunta: null, e1_garantido: null, e2_recorte: null, e3_configuracao: null,
    e3_supervisao: null, e4_atuacao: null, e4_roteiro: null, e4_material: null,
    e4_grupos: null, e5_desvio: null, e5_tratamento: null, e5_discussao: null,
    escala_industrial: null, roteiro_resumo: null, dimensoes: [],
  }
}

export function NovaAtividade() {
  const navegar = useNavigate()
  const [dados, setDados] = useState<RascunhoAtividade>(rascunhoVazio)
  const [passo, setPasso] = useState(1)
  const [salvando, setSalvando] = useState(false)
  const [recusa, setRecusa] = useState<string | null>(null)

  function definir<C extends keyof Atividade>(campo: C, valor: RascunhoAtividade[C]) {
    setRecusa(null)
    setDados((atual) => {
      const novo = { ...atual, [campo]: valor }
      // Desmarcar o desvio apaga o tratamento: sem isso o banco recusaria a
      // linha, e o docente não teria como saber por quê, já que o campo some.
      if (campo === 'e5_desvio' && valor !== true) novo.e5_tratamento = null
      return novo
    })
  }

  /** O problema que impede sair deste passo, se houver. */
  function problemaDoPasso(): string | null {
    const problema = problemaNaAtividade(dados)
    if (!problema) return null
    return PASSO_DO_CAMPO[problema.campo] <= passo ? problema.mensagem : null
  }

  function avancar() {
    const impedimento = problemaDoPasso()
    if (impedimento) return setRecusa(impedimento)
    setRecusa(null)
    setPasso((p) => Math.min(p + 1, TOTAL_DE_PASSOS))
  }

  function voltar() {
    setRecusa(null)
    setPasso((p) => Math.max(p - 1, 1))
  }

  async function salvar() {
    const problema = problemaNaAtividade(dados)
    if (problema) {
      setPasso(PASSO_DO_CAMPO[problema.campo])
      setRecusa(problema.mensagem)
      return
    }

    setSalvando(true)
    // A verificação acima garante que todo campo obrigatório está preenchido.
    const atividade = await criarAtividade(dados as Atividade)
    setSalvando(false)

    if (!atividade) {
      setRecusa('Não foi possível gravar a atividade. Tente de novo.')
      return
    }
    navegar(`/atividade/${atividade.id}/link`)
  }

  return (
    <>
      <Cabecalho aoSair={() => void sair()} />
      <Pagina largura="formulario">
        <BarraProgresso passo={passo} total={TOTAL_DE_PASSOS} />

        <div className="mt-6">
          <Titulo>{TITULOS[passo - 1]}</Titulo>
        </div>

        <div className="mt-7 flex flex-col gap-7">
          {passo === 1 && <PassoIdentificacao dados={dados} definir={definir} />}
          {passo === 2 && <PassoEixos dados={dados} definir={definir} />}
          {passo === 3 && <PassoEscalaERoteiro dados={dados} definir={definir} />}
          {passo === 4 && <PassoDimensoes dados={dados} definir={definir} />}
        </div>

        {recusa && (
          <div className="mt-6">
            <Aviso tom="alerta">{recusa}</Aviso>
          </div>
        )}

        <div className="mt-8 flex items-center gap-3 border-t border-traco pt-6">
          {passo > 1 && (
            <Botao variante="secundario" onClick={voltar}>
              Voltar
            </Botao>
          )}
          {passo < TOTAL_DE_PASSOS ? (
            <Botao onClick={avancar}>Continuar</Botao>
          ) : (
            <Botao onClick={() => void salvar()} disabled={salvando}>
              {salvando ? 'Salvando' : 'Salvar atividade'}
            </Botao>
          )}
        </div>

        <AssinaturaSemLink />
      </Pagina>
    </>
  )
}

type PassoProps = {
  dados: RascunhoAtividade
  definir: <C extends keyof Atividade>(campo: C, valor: RascunhoAtividade[C]) => void
}

function PassoIdentificacao({ dados, definir }: PassoProps) {
  return (
    <>
      <CampoTexto
        rotulo="Componente curricular"
        valor={dados.componente ?? ''}
        aoMudar={(v) => definir('componente', v)}
        placeholder="Análise de Alimentos"
      />
      <CampoOpcao
        rotulo="Curso"
        opcoes={OPCOES_CURSO}
        valor={dados.curso}
        aoMudar={(v) => definir('curso', v)}
      />
      <CampoOpcao
        rotulo="Laboratório"
        opcoes={OPCOES_LABORATORIO}
        valor={dados.laboratorio}
        aoMudar={(v) => definir('laboratorio', v)}
      />
      <CampoTexto
        rotulo="Data da atividade"
        tipo="date"
        valor={dados.data ?? ''}
        aoMudar={(v) => definir('data', v)}
      />
      <CampoTexto
        rotulo="Estudantes presentes"
        tipo="number"
        min={1}
        max={200}
        valor={dados.n_estudantes === null ? '' : String(dados.n_estudantes)}
        aoMudar={(v) => definir('n_estudantes', v === '' ? null : Number(v))}
      />
    </>
  )
}

function PassoEixos({ dados, definir }: PassoProps) {
  return (
    <>
      {EIXOS.map((eixo) => (
        <GrupoEixo
          key={eixo.numero}
          eixo={eixo}
          dados={dados}
          aoEscolherOpcao={(campo: CampoDeOpcao, valor: string) =>
            definir(campo, valor as RascunhoAtividade[CampoDeOpcao])
          }
          aoEscolherSimNao={(campo: CampoSimNao, valor: boolean) => definir(campo, valor)}
        />
      ))}
    </>
  )
}

function PassoEscalaERoteiro({ dados, definir }: PassoProps) {
  return (
    <>
      <CampoOpcao
        rotulo={ESCALA_PERGUNTA}
        opcoes={ESCALA_INDUSTRIAL}
        valor={dados.escala_industrial}
        aoMudar={(v) => definir('escala_industrial', v as EscalaIndustrial)}
      />
      <CampoTexto
        rotulo="Resumo do roteiro"
        ajuda="Opcional. Uma ou duas linhas sobre o que foi pedido aos estudantes."
        linhas={4}
        valor={dados.roteiro_resumo ?? ''}
        aoMudar={(v) => definir('roteiro_resumo', v === '' ? null : v)}
      />
    </>
  )
}

function PassoDimensoes({ dados, definir }: PassoProps) {
  return (
    <CampoMultiplo
      rotulo="Que dimensões formativas você pretendeu desenvolver?"
      ajuda="Marque quantas quiser, ou nenhuma."
      opcoes={OPCOES_DIMENSAO}
      valores={dados.dimensoes ?? []}
      aoMudar={(v) => definir('dimensoes', v as IndiceDimensao[])}
    />
  )
}
