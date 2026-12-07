import { createClient } from '@supabase/supabase-js'

const url = raizDoProjeto(import.meta.env.VITE_SUPABASE_URL)
const chavePublicavel = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

if (!url || !chavePublicavel) {
  throw new Error(
    'Variáveis de ambiente ausentes. Copie .env.example para .env.local e preencha ' +
      'VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY.',
  )
}

/**
 * Devolve apenas o endereço raiz do projeto, descartando caminho e barra final.
 *
 * O painel do Supabase mostra vários endereços derivados do projeto, como o do
 * REST em /rest/v1. O cliente monta o caminho por conta própria, então qualquer
 * sobra ali produz uma rota inexistente e toda chamada falha com 404 e a mensagem
 * "Invalid path specified in request URL", que não diz onde está o erro.
 */
function raizDoProjeto(valor: string | undefined): string {
  const limpo = (valor ?? '').trim().replace(/\/+$/, '')
  if (!limpo) return ''

  const raiz = limpo.match(/^(https?:\/\/[^/]+)/)?.[1]
  if (!raiz) {
    throw new Error(`VITE_SUPABASE_URL não é um endereço válido: ${limpo}`)
  }
  if (raiz !== limpo) {
    console.warn(
      `[RePAL] VITE_SUPABASE_URL tem caminho a mais (${limpo}). ` +
        `Usando apenas ${raiz}. Corrija o .env.local.`,
    )
  }
  return raiz
}

// Cliente único da aplicação. Nenhum outro arquivo chama createClient.
//
// A publishable key substitui a anon key, descontinuada pelo Supabase, e tem os
// mesmos privilégios: quem decide o que este cliente alcança são as políticas de
// acesso por linha do banco.
//
// flowType 'pkce' não é detalhe de configuração: no fluxo implícito o Supabase
// devolve a sessão no fragmento da URL, que é exatamente onde mora o roteamento
// por hash exigido pelo GitHub Pages. Com PKCE o retorno vem como parâmetro de
// consulta e os dois deixam de disputar o mesmo espaço.
export const supabase = createClient(url, chavePublicavel, {
  auth: {
    flowType: 'pkce',
    detectSessionInUrl: true,
    persistSession: true,
    autoRefreshToken: true,
  },
})
