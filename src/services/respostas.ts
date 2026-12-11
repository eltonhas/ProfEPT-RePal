import { supabase } from '../lib/supabase'
import type { AtividadePublica } from '../types/atividade'
import type { NovaResposta, RetornoDoAgregado } from '../types/resposta'
import { codigoValido, normalizarCodigo } from '../utils/codigo'

/**
 * O que o estudante alcança pelo código.
 *
 * Passa pela função `atividade_publica` do banco, e não por `select` na tabela,
 * porque é dentro dela que está o recorte: ela devolve id, componente,
 * laboratório e data, e mais nada. Se o estudante pudesse ler o registro do
 * docente antes de responder, a resposta sairia enviesada e o confronto da tela
 * T5 perderia o sentido. Trocar isto por uma consulta à tabela não é uma
 * reorganização de código: é remover a proteção.
 *
 * Devolve null para código inválido, inexistente ou de coleta encerrada, sem
 * distinguir os três casos — nem aqui nem na tela. Ver PRD, tratamento de falhas.
 */
export async function buscarAtividadePublica(codigo: string): Promise<AtividadePublica | null> {
  const limpo = normalizarCodigo(codigo ?? '')
  if (!codigoValido(limpo)) return null

  const { data, error } = await supabase.rpc('atividade_publica', { p_codigo: limpo })

  if (error) {
    console.error('[RePAL] falha ao buscar a atividade pelo código:', error)
    return null
  }

  // A função do banco devolve uma tabela, então o retorno vem como lista.
  const linha = Array.isArray(data) ? data[0] : data
  return (linha as AtividadePublica | undefined) ?? null
}

/**
 * Grava a resposta do estudante. Devolve false em qualquer recusa, inclusive na
 * da política do banco quando a coleta já foi encerrada entre o carregamento da
 * tela e o envio.
 *
 * Nada aqui identifica quem respondeu: a tabela não tem campo para isso, e o
 * papel anônimo com que esta chamada é feita não tem permissão de leitura em
 * lugar nenhum.
 */
export async function enviarResposta(
  atividadeId: string,
  resposta: NovaResposta,
): Promise<boolean> {
  if (!atividadeId) return false

  const { error } = await supabase
    .from('respostas')
    .insert({ ...resposta, atividade_id: atividadeId })

  if (error) console.error('[RePAL] falha ao enviar a resposta:', error)
  return !error
}

/**
 * O agregado das respostas de uma atividade do próprio docente.
 *
 * Duas regras moram na função do banco, e não aqui: só o docente da atividade
 * obtém o agregado, e nada é devolvido abaixo de três respostas — nem parcial.
 * Com menos de três, o retorno traz apenas o total, e é o banco que decide
 * isso, de modo que nem um cliente adulterado alcança as respostas.
 *
 * Devolve null quando a chamada falha, inclusive quando a atividade é de outro
 * docente: para quem pergunta, "não deu" e "não é sua" são a mesma coisa.
 */
export async function obterAgregado(atividadeId: string): Promise<RetornoDoAgregado | null> {
  if (!atividadeId) return null

  const { data, error } = await supabase.rpc('respostas_agregadas', {
    p_atividade: atividadeId,
  })

  if (error) {
    console.error('[RePAL] falha ao obter o agregado:', error)
    return null
  }
  return (data as RetornoDoAgregado | null) ?? null
}
