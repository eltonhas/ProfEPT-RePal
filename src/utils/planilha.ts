import { DIMENSOES } from '../data/dimensoes'
import { EIXOS } from '../data/eixos'
import {
  ESCALA_INDUSTRIAL,
  ESCALA_PERGUNTA,
  Q1_DECISAO,
  Q2_RESULTADOS,
  Q3_CONVERSA,
  Q3_NENHUMA_ROTULO,
  Q4_DESVIO,
  RESUMO_DAS_PERGUNTAS,
} from '../data/opcoes'
import type { LinhaExportacao } from '../types/exportacao'

type Celula = string | number

/*
  As colunas da planilha.

  Os cabeçalhos das perguntas ao docente são os enunciados do formulário de
  registro, palavra por palavra, e os valores são os rótulos das opções. Nada é
  escrito aqui: tudo vem de EIXOS e de opcoes.ts. Reescrever um enunciado nesta
  linha faria a planilha dizer uma coisa e a tela de registro outra, e ninguém
  perceberia até alguém comparar as duas.
*/

/** Os treze campos de configuração, na ordem dos eixos, com enunciado e opções. */
const CAMPOS = [
  ...EIXOS.flatMap((eixo) =>
    eixo.campos.map((campo) => ({
      campo: campo.campo as string,
      pergunta: campo.pergunta,
      opcoes:
        campo.tipo === 'opcao'
          ? campo.opcoes
          : [
              { valor: 'true', rotulo: campo.rotuloSim },
              { valor: 'false', rotulo: campo.rotuloNao },
            ],
    })),
  ),
  { campo: 'escala_industrial', pergunta: ESCALA_PERGUNTA, opcoes: ESCALA_INDUSTRIAL },
] as const

/** As dezoito colunas de contagem das respostas da turma. */
const CONTAGENS = [
  ...Q1_DECISAO.map((o) => ({ chave: 'q1' as const, valor: o.valor as string, rotulo: o.rotulo })),
  ...Q2_RESULTADOS.map((o) => ({ chave: 'q2' as const, valor: o.valor as string, rotulo: o.rotulo })),
  ...Q3_CONVERSA.map((o) => ({ chave: 'q3' as const, valor: o.valor as string, rotulo: o.rotulo })),
  { chave: 'q3' as const, valor: 'nenhuma', rotulo: Q3_NENHUMA_ROTULO },
  ...Q4_DESVIO.map((o) => ({ chave: 'q4' as const, valor: o.valor as string, rotulo: o.rotulo })),
]

export function cabecalhoDaPlanilha(): string[] {
  return [
    'Data',
    'Componente curricular',
    'Curso',
    'Laboratório',
    'Estudantes presentes',
    ...CAMPOS.map((c) => c.pergunta),
    'Dimensões formativas marcadas',
    'Resumo do roteiro',
    'Coleta',
    'Respostas recebidas',
    ...CONTAGENS.map((c) => `${RESUMO_DAS_PERGUNTAS[c.chave]}: ${c.rotulo}`),
  ]
}

export function linhaDaPlanilha(linha: LinhaExportacao): Celula[] {
  return [
    linha.data,
    linha.componente,
    linha.curso,
    linha.laboratorio,
    linha.n_estudantes,
    ...CAMPOS.map((c) => rotuloDoValor(c.opcoes, linha.config[c.campo])),
    linha.dimensoes
      .map((i) => DIMENSOES.find((d) => d.indice === i)?.rotulo ?? String(i))
      .join(' | '),
    linha.roteiro_resumo,
    linha.coleta_aberta ? 'aberta' : 'encerrada',
    linha.respostas,
    // Abaixo de três respostas as colunas da turma ficam vazias, e não em zero:
    // zero diria que ninguém marcou aquela opção, quando o que houve foi que as
    // respostas não foram liberadas.
    ...CONTAGENS.map((c) => (linha.liberado ? contagem(linha, c.chave, c.valor) : '')),
  ]
}

function rotuloDoValor(
  opcoes: readonly { valor: string; rotulo: string }[],
  valor: string | boolean | null | undefined,
): string {
  if (valor === null || valor === undefined) return ''
  return opcoes.find((o) => o.valor === String(valor))?.rotulo ?? String(valor)
}

function contagem(linha: LinhaExportacao, chave: 'q1' | 'q2' | 'q3' | 'q4', valor: string): number {
  if (chave === 'q3') {
    if (!linha.q3) return 0
    return valor === 'nenhuma' ? linha.q3.nenhuma : (linha.q3.marcadas[valor] ?? 0)
  }
  return linha[chave]?.[valor] ?? 0
}

/** "repal-2026-08-01-a-2026-12-31.csv" */
export function nomeDoArquivo(inicio: string, fim: string): string {
  return `repal-${inicio}-a-${fim}.csv`
}
