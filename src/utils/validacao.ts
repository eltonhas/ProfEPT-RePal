import { DIMENSOES } from '../data/dimensoes'
import { EIXOS } from '../data/eixos'
import { CURSOS, ESCALA_INDUSTRIAL, LABORATORIOS } from '../data/opcoes'
import type { NovaAtividade, RascunhoAtividade } from '../types/atividade'

export type Problema = {
  /** Campo onde está o problema, para o formulário levar o docente até ele. */
  campo: keyof NovaAtividade
  mensagem: string
}

const LIMITE_RESUMO = 2000
const DATA_ISO = /^\d{4}-\d{2}-\d{2}$/

/**
 * Devolve o primeiro problema da atividade, ou null se ela estiver pronta para
 * gravar. É função pura: o serviço a usa antes de chamar o banco, e o
 * formulário a usa para saber a qual passo voltar.
 */
export function problemaNaAtividade(dados: RascunhoAtividade): Problema | null {
  if (!dados.componente?.trim()) {
    return { campo: 'componente', mensagem: 'Informe o componente curricular.' }
  }
  if (!dados.curso || !CURSOS.includes(dados.curso)) {
    return { campo: 'curso', mensagem: 'Escolha um dos cursos da lista.' }
  }
  if (!dados.laboratorio || !LABORATORIOS.includes(dados.laboratorio)) {
    return { campo: 'laboratorio', mensagem: 'Escolha um dos laboratórios da lista.' }
  }

  const problemaDaData = verificarData(dados.data ?? '')
  if (problemaDaData) return problemaDaData

  const n = dados.n_estudantes
  if (n === null || !Number.isInteger(n) || n < 1 || n > 200) {
    return { campo: 'n_estudantes', mensagem: 'Informe de 1 a 200 estudantes presentes.' }
  }

  const problemaDeEixo = verificarEixos(dados)
  if (problemaDeEixo) return problemaDeEixo

  if (!ESCALA_INDUSTRIAL.some((o) => o.valor === dados.escala_industrial)) {
    return { campo: 'escala_industrial', mensagem: 'Responda sobre a relação com a escala industrial.' }
  }

  // Lista vazia é resposta válida, e não falta de preenchimento: uma atividade
  // em que o docente não nomeia nenhuma dimensão formativa é justamente o que
  // o capítulo de resultados chama de praticismo. Obrigar a marcar ao menos uma
  // apagaria esse dado.
  const dimensoes = dados.dimensoes ?? []
  const indicesValidos = DIMENSOES.map((d) => d.indice)
  if (dimensoes.some((i) => !indicesValidos.includes(i))) {
    return { campo: 'dimensoes', mensagem: 'Há uma dimensão formativa que não existe na lista.' }
  }
  if (new Set(dimensoes).size !== dimensoes.length) {
    return { campo: 'dimensoes', mensagem: 'A mesma dimensão formativa foi marcada duas vezes.' }
  }

  if (dados.roteiro_resumo && dados.roteiro_resumo.length > LIMITE_RESUMO) {
    return {
      campo: 'roteiro_resumo',
      mensagem: `O resumo do roteiro passa de ${LIMITE_RESUMO} caracteres.`,
    }
  }

  return null
}

function verificarData(data: string): Problema | null {
  if (!DATA_ISO.test(data ?? '')) {
    return { campo: 'data', mensagem: 'Informe a data da atividade.' }
  }

  const [ano, mes, dia] = data.split('-').map(Number)
  if (ano === undefined || mes === undefined || dia === undefined) {
    return { campo: 'data', mensagem: 'Informe a data da atividade.' }
  }

  // O meio-dia evita que o fuso jogue a data para o dia anterior ou seguinte.
  const quando = new Date(ano, mes - 1, dia, 12)

  // O construtor do JavaScript não recusa data inexistente: ele transborda, e
  // 30 de fevereiro vira 2 de março em silêncio. A comparação abaixo é o que
  // pega isso.
  const transbordou =
    quando.getFullYear() !== ano || quando.getMonth() !== mes - 1 || quando.getDate() !== dia
  if (transbordou) {
    return { campo: 'data', mensagem: 'Essa data não existe.' }
  }

  // Faixa plausível, para pegar ano digitado errado.
  const hoje = new Date()
  const amanha = new Date(hoje.getTime() + 24 * 60 * 60 * 1000)
  if (quando > amanha) {
    return { campo: 'data', mensagem: 'A data está no futuro. Confira o ano.' }
  }
  if (hoje.getFullYear() - quando.getFullYear() > 5) {
    return { campo: 'data', mensagem: 'A data está muito atrás. Confira o ano.' }
  }
  return null
}

/**
 * Os valores aceitos vêm das próprias opções declaradas em data/eixos.ts, e não
 * de uma segunda lista escrita aqui: duas listas divergem com o tempo.
 */
function verificarEixos(dados: RascunhoAtividade): Problema | null {
  for (const eixo of EIXOS) {
    for (const campo of eixo.campos) {
      if (campo.tipo === 'sim_nao') {
        if (typeof dados[campo.campo] !== 'boolean') {
          return { campo: campo.campo, mensagem: `Responda: ${campo.pergunta}` }
        }
        continue
      }

      const valor = dados[campo.campo]

      if (campo.somenteComDesvio && !dados.e5_desvio) {
        if (valor !== null) {
          return {
            campo: campo.campo,
            mensagem: 'O tratamento do desvio foi preenchido, mas não houve desvio.',
          }
        }
        continue
      }

      if (!campo.opcoes.some((o) => o.valor === valor)) {
        return { campo: campo.campo, mensagem: `Responda: ${campo.pergunta}` }
      }
    }
  }
  return null
}
