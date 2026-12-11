import { supabase } from '../lib/supabase'
import type { FiltrosAcervo, ItemAcervo } from '../types/acervo'

/**
 * As atividades registradas no campus, por qualquer docente.
 *
 * A consulta passa pela função `acervo` do banco, que devolve a configuração
 * pedagógica sem `docente_id` e sem `id` da atividade. O recorte acontece lá, e
 * não aqui: se fosse feito na interface, os campos viriam pela rede e bastaria
 * abrir a aba de rede do navegador para saber quem conduziu cada prática.
 */
export async function consultarAcervo(filtros: FiltrosAcervo): Promise<ItemAcervo[] | null> {
  const componente = filtros.componente?.trim()

  const { data, error } = await supabase.rpc('acervo', {
    p_laboratorio: filtros.laboratorio || null,
    p_componente: componente || null,
    p_dimensao: filtros.dimensao,
  })

  if (error) {
    console.error('[RePAL] falha ao consultar o acervo:', error)
    return null
  }

  return (data as ItemAcervo[] | null) ?? []
}
