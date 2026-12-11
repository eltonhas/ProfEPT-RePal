import { supabase } from '../lib/supabase'
import type { RetornoPeriodo } from '../types/periodo'

const DATA_ISO = /^\d{4}-\d{2}-\d{2}$/

/**
 * O retorno das atividades de um período, do próprio docente.
 *
 * A agregação toda acontece no banco, numa função com privilégio definido. Duas
 * razões: a regra das três respostas precisa valer onde o dado está, e não na
 * interface; e trazer as respostas cruas para o navegador só para somá-las aqui
 * entregaria ao docente exatamente as linhas individuais que a tela do
 * estudante promete que ele não vê.
 */
export async function obterRetornoPeriodo(
  inicio: string,
  fim: string,
): Promise<RetornoPeriodo | null> {
  if (!DATA_ISO.test(inicio) || !DATA_ISO.test(fim)) return null
  // Comparação de texto resolve: em AAAA-MM-DD a ordem alfabética é a cronológica.
  if (inicio > fim) return null

  const { data, error } = await supabase.rpc('retorno_periodo', {
    p_inicio: inicio,
    p_fim: fim,
  })

  if (error) {
    console.error('[RePAL] falha ao obter o retorno do período:', error)
    return null
  }

  return (data as RetornoPeriodo | null) ?? null
}
