import { supabase } from '../lib/supabase'
import type { LinhaExportacao } from '../types/exportacao'

const DATA_ISO = /^\d{4}-\d{2}-\d{2}$/

/**
 * As atividades do período, uma a uma, com as respostas já contadas no banco.
 *
 * A contagem acontece lá pela mesma razão do retorno do período: trazer as
 * respostas cruas para montar a planilha aqui entregaria ao navegador as linhas
 * individuais que a tela do estudante promete que o docente não vê.
 */
export async function obterExportacao(
  inicio: string,
  fim: string,
): Promise<LinhaExportacao[] | null> {
  if (!DATA_ISO.test(inicio) || !DATA_ISO.test(fim)) return null
  if (inicio > fim) return null

  const { data, error } = await supabase.rpc('exportacao_periodo', {
    p_inicio: inicio,
    p_fim: fim,
  })

  if (error) {
    console.error('[RePAL] falha ao montar a exportação:', error)
    return null
  }

  return (data as LinhaExportacao[] | null) ?? null
}
