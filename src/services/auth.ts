import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type ResultadoEnvio =
  | { ok: true }
  | { ok: false; motivo: string; detalhe?: string }

/**
 * Envia o link mágico. Devolve o motivo da recusa, e não apenas um falso, porque
 * sem a mensagem do Supabase não há como saber se o problema é a chave, o endereço
 * de retorno ou o limite de envios.
 */
export async function enviarLinkMagico(email: string): Promise<ResultadoEnvio> {
  const limpo = email.trim().toLowerCase()
  if (!FORMATO_EMAIL.test(limpo)) {
    return { ok: false, motivo: 'O endereço informado não parece um e-mail válido.' }
  }

  const { error } = await supabase.auth.signInWithOtp({
    email: limpo,
    options: { emailRedirectTo: enderecoDeRetorno() },
  })

  if (!error) return { ok: true }

  console.error('[RePAL] falha ao enviar o link mágico:', error)
  return { ok: false, motivo: explicar(error.message), detalhe: error.message }
}

/** Traduz as recusas conhecidas do Supabase para o que fazer a respeito. */
function explicar(mensagem: string): string {
  const m = mensagem.toLowerCase()

  // O remetente embutido do Supabase só entrega para endereços da equipe do
  // projeto. É a recusa que um colega de outro e-mail vai receber, e sem esta
  // tradução ela chega como "O Supabase recusou o envio", que não ajuda ninguém.
  if (m.includes('not authorized') || m.includes('not allowed for this address'))
    return 'Este endereço não está liberado para receber o link. O projeto ainda usa o remetente de testes do Supabase, que só entrega para a equipe dele. Para abrir o acesso a outros docentes, é preciso configurar um serviço de e-mail próprio em Authentication > Emails > SMTP Settings.'

  if (m.includes('rate limit') || m.includes('too many') || m.includes('for security purposes'))
    return 'O envio de e-mails deste projeto atingiu o limite da hora. Com o remetente de testes do Supabase são dois por hora, para o projeto inteiro. Espere e tente de novo, ou configure um serviço de e-mail próprio.'

  if (m.includes('api key') || m.includes('unauthorized') || m.includes('invalid jwt'))
    return 'A chave do projeto não foi aceita. Confira VITE_SUPABASE_PUBLISHABLE_KEY no .env.local e reinicie o servidor de desenvolvimento.'

  if (m.includes('redirect'))
    return 'O endereço de retorno não está liberado. Acrescente o endereço desta página em Authentication > URL Configuration > Redirect URLs.'

  if (m.includes('signups not allowed') || m.includes('signup') || m.includes('disabled'))
    return 'O projeto está com a criação de novos usuários desativada em Authentication > Sign In / Providers.'

  if (m.includes('error sending') || m.includes('smtp'))
    return 'O Supabase aceitou o pedido mas não conseguiu enviar o e-mail. Veja Authentication > Emails, e os registros em Logs > Auth.'

  if (m.includes('failed to fetch') || m.includes('network') || m.includes('load failed'))
    return 'Não foi possível falar com o Supabase. Confira VITE_SUPABASE_URL no .env.local e a sua conexão.'

  return 'O Supabase recusou o envio.'
}

export async function obterSessao(): Promise<Session | null> {
  const { data } = await supabase.auth.getSession()
  return data.session
}

/** Assina as mudanças de sessão e devolve a função que cancela a assinatura. */
export function aoMudarSessao(quandoMudar: (sessao: Session | null) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((_evento, sessao) => quandoMudar(sessao))
  return () => data.subscription.unsubscribe()
}

export async function sair(): Promise<void> {
  await supabase.auth.signOut()
}

/**
 * Endereço para onde o link mágico devolve o docente: origem e caminho, sem hash
 * e sem parâmetros. Funciona igual em desenvolvimento e em subpasta do GitHub Pages.
 * Este endereço precisa estar cadastrado em Authentication > URL Configuration.
 */
function enderecoDeRetorno(): string {
  return window.location.origin + window.location.pathname
}
