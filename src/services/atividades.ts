import { supabase } from '../lib/supabase'
import type { Atividade, AtividadeListada, NovaAtividade } from '../types/atividade'
import type { Problema } from '../utils/validacao'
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
  // Duas chamadas, e não um select com a contagem embutida. Embutir a contagem
  // (`select *, respostas(count)`) é leitura da tabela respostas, e ela está
  // fechada para todo mundo: é assim que a regra das três respostas vale no
  // banco e não só na tela. A contagem vem por função, que devolve número e
  // nunca conteúdo.
  const [lista, contagens] = await Promise.all([
    supabase
      .from('atividades')
      .select('*')
      .order('data', { ascending: false })
      .order('criado_em', { ascending: false }),
    supabase.rpc('contagens_do_docente'),
  ])

  if (lista.error || contagens.error) {
    console.error('[RePAL] falha ao listar as atividades:', lista.error ?? contagens.error)
    return null
  }

  const total = new Map<string, number>(
    ((contagens.data ?? []) as { atividade_id: string; total: number }[]).map((c) => [
      c.atividade_id,
      c.total,
    ]),
  )

  return ((lista.data ?? []) as Atividade[]).map((a) => ({
    ...a,
    respostas_recebidas: total.get(a.id) ?? 0,
  }))
}



/** Uma atividade do docente, pelo id. Null quando não existe ou não é dele. */
export async function obterAtividade(id: string): Promise<Atividade | null> {
  if (!id) return null

  const { data, error } = await supabase.from('atividades').select('*').eq('id', id).single()

  if (error) {
    console.error('[RePAL] falha ao buscar a atividade:', error)
    return null
  }
  return data as Atividade
}

/**
 * Quantas respostas a atividade já recebeu. Passa pela função do banco, e não
 * por consulta à tabela, porque é lá que está o recorte que impede um docente
 * de contar as respostas de outro.
 */
export async function contarRespostas(id: string): Promise<number> {
  if (!id) return 0

  const { data, error } = await supabase.rpc('contar_respostas', { p_atividade: id })
  if (error) {
    console.error('[RePAL] falha ao contar as respostas:', error)
    return 0
  }
  return typeof data === 'number' ? data : 0
}

export type ResultadoEdicao =
  | { ok: true; atividade: Atividade }
  | { ok: false; problema: Problema | null; selada: boolean }

/**
 * Grava as alterações. A configuração pedagógica fica selada no banco assim que
 * a primeira resposta chega: se o docente tentar mudá-la depois, o gatilho
 * recusa e isto devolve `selada`, para a tela explicar em vez de só falhar.
 */
export async function editarAtividade(
  id: string,
  dados: NovaAtividade,
): Promise<ResultadoEdicao> {
  const problema = problemaNaAtividade(dados)
  if (problema) return { ok: false, problema, selada: false }

  const { data, error } = await supabase
    .from('atividades')
    .update(dados)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('[RePAL] falha ao editar a atividade:', error)
    return { ok: false, problema: null, selada: error.message.includes('configuracao selada') }
  }
  return { ok: true, atividade: data as Atividade }
}

/**
 * Apaga a atividade e, por cascata, todas as respostas da turma. Não há volta,
 * e não há exclusão disfarçada: a linha sai do banco. Quem chama tem de ter
 * avisado o docente de quantas respostas vão junto.
 */
export async function excluirAtividade(id: string): Promise<boolean> {
  if (!id) return false

  const { error } = await supabase.from('atividades').delete().eq('id', id)
  if (error) console.error('[RePAL] falha ao excluir a atividade:', error)
  return !error
}

/**
 * Encerra a coleta. A partir daqui o link da turma deixa de aceitar resposta, e
 * quem o abrir vê a mesma tela de quem digitou um código inexistente.
 *
 * Quem recusa de fato é o banco: a política de inserção anônima exige
 * `respostas_abertas`, de modo que nem um cliente adulterado grava depois do
 * encerramento. Esta função só vira a chave.
 *
 * Não há volta por aqui, de propósito: reabrir a coleta depois de o docente ter
 * visto as respostas permitiria convidar mais gente a responder sabendo o que
 * já veio.
 */
export async function encerrarColeta(atividadeId: string): Promise<boolean> {
  if (!atividadeId) return false

  const { error } = await supabase
    .from('atividades')
    .update({ respostas_abertas: false })
    .eq('id', atividadeId)

  if (error) console.error('[RePAL] falha ao encerrar a coleta:', error)
  return !error
}
