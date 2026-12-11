import { supabase } from '../lib/supabase'
import type { AtividadePublica } from '../types/atividade'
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
