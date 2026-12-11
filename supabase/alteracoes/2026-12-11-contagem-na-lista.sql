-- RePAL — contagem de respostas na lista de atividades (correção)
-- Rode este arquivo inteiro no editor SQL do Supabase.
--
-- A lista de atividades trazia a contagem de respostas embutida no próprio
-- select (`select *, respostas(count)`). Isso é leitura da tabela respostas, e
-- deixou de funcionar quando o select nela foi fechado — corretamente, porque
-- a regra das três respostas precisa valer no banco e não só na tela.
--
-- A contagem passa a vir por função com privilégio definido, que devolve
-- apenas o par identificador/total das atividades do próprio docente. Número,
-- nunca conteúdo: saber quantas respostas chegaram não revela nenhuma delas, e
-- é o que a lista precisa para dizer "aguardando" ou "3 respostas".

create or replace function public.contagens_do_docente()
returns table (atividade_id uuid, total int)
language sql
security definer
set search_path = public
stable
as $$
  select r.atividade_id, count(*)::int
    from public.respostas r
    join public.atividades a on a.id = r.atividade_id
   where a.docente_id = auth.uid()
   group by r.atividade_id
$$;

revoke all on function public.contagens_do_docente() from public;
grant execute on function public.contagens_do_docente() to authenticated;
