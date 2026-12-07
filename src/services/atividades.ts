import { supabase } from '../lib/supabase'
import type { Atividade, AtividadeListada, NovaAtividade } from '../types/atividade'
import { gerarCodigoDeAcesso } from '../utils/codigo'
import { problemaNaAtividade } from '../utils/validacao'

/** Quantas vezes tentar de novo quando o código sorteado já existe. */
const TENTATIVAS_DE_CODIGO = 5

/**
 * Grava a atividade e devolve a linha criada, com o código de acesso.
 * Devolve null sem tocar na rede quando os dados não passam na validação.
 */
export async function criarAtividade(dados: NovaAtividade): Promise<Atividade | null> {
  if (problemaNaAtividade(dados)) return null

  const { data: sessao } = await supabase.auth.getSession()
  const docente = sessao.session?.user.id
  if (!docente) return null

  for (let tentativa = 0; tentativa < TENTATIVAS_DE_CODIGO; tentativa++) {
    const { data, error } = await supabase
      .from('atividades')
      .insert({ ...dados, docente_id: docente, codigo_acesso: gerarCodigoDeAcesso() })
      .select()
      .single()

    if (!error) return data as Atividade

    // 23505 é violação de unicidade. Com 32^8 códigos a colisão é remotíssima,
    // mas é a única falha que vale repetir: qualquer outra se repetiria igual.
    if (error.code !== '23505') {
      console.error('[RePAL] falha ao criar a atividade:', error)
      return null
    }
  }

  console.error('[RePAL] não foi possível sortear um código de acesso livre')
  return null
}

/**
 * As atividades do docente autenticado, mais recentes primeiro, com quantas
 * respostas cada uma já recebeu. Não há filtro por docente na consulta: quem
 * filtra é a política de acesso do banco, e é lá que a regra precisa valer.
 *
 * Devolve null quando a consulta falha, e lista vazia quando o docente não tem
 * atividade nenhuma. A distinção não é preciosismo: sem ela, uma falha de rede
 * apareceria como estado vazio, dizendo ao docente que ele não registrou nada
 * quando pode ter registrado vinte.
 */
export async function listarAtividades(): Promise<AtividadeListada[] | null> {
  const { data, error } = await supabase
    .from('atividades')
    .select('*, respostas(count)')
    .order('data', { ascending: false })
    .order('criado_em', { ascending: false })

  if (error) {
    console.error('[RePAL] falha ao listar as atividades:', error)
    return null
  }

  return (data ?? []).map(comContagem)
}

type LinhaComContagem = Atividade & { respostas?: { count: number }[] }

function comContagem(linha: LinhaComContagem): AtividadeListada {
  const { respostas, ...atividade } = linha
  return { ...atividade, respostas_recebidas: respostas?.[0]?.count ?? 0 }
}
