-- RePAL — exportação do período (tarefa 5.4)
-- Rode este arquivo inteiro no editor SQL do Supabase.
--
-- Uma linha por atividade do período, com a configuração pedagógica e as
-- respostas da turma já contadas. A regra das três respostas vale aqui como
-- vale na tela: abaixo do limite a atividade aparece, porque é registro do
-- próprio docente, mas sem nenhuma contagem de resposta.
--
-- O que esta função não devolve, e não deve passar a devolver: docente_id,
-- id da atividade, código de acesso e o texto das respostas abertas. Os dois
-- primeiros identificam quem conduziu; o terceiro abre o formulário a quem
-- tiver a planilha; o quarto é texto livre do estudante, que sai da tela e
-- passaria a circular em arquivo.

create or replace function public.exportacao_periodo(p_inicio date, p_fim date)
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_docente uuid := auth.uid();
  v_minimo  constant int := 3;
  v_linhas  jsonb;
begin
  if v_docente is null then
    raise exception 'sem permissao';
  end if;

  if p_inicio is null or p_fim is null or p_inicio > p_fim then
    raise exception 'periodo invalido';
  end if;

  select coalesce(jsonb_agg(linha order by ordem), '[]'::jsonb)
    into v_linhas
    from (
      select a.data as ordem,
             jsonb_build_object(
               'data',           a.data,
               'componente',     a.componente,
               'curso',          a.curso,
               'laboratorio',    a.laboratorio,
               'n_estudantes',   a.n_estudantes,
               'roteiro_resumo', a.roteiro_resumo,
               'dimensoes',      to_jsonb(a.dimensoes),
               'config', jsonb_build_object(
                 'e1_pergunta',       a.e1_pergunta,
                 'e1_garantido',      a.e1_garantido,
                 'e2_recorte',        a.e2_recorte,
                 'e3_configuracao',   a.e3_configuracao,
                 'e3_supervisao',     a.e3_supervisao,
                 'e4_atuacao',        a.e4_atuacao,
                 'e4_roteiro',        a.e4_roteiro,
                 'e4_material',       a.e4_material,
                 'e4_grupos',         a.e4_grupos,
                 'e5_desvio',         a.e5_desvio,
                 'e5_tratamento',     a.e5_tratamento,
                 'e5_discussao',      a.e5_discussao,
                 'escala_industrial', a.escala_industrial),
               'coleta_aberta',  a.respostas_abertas,
               'respostas',      c.total,
               'liberado',       c.total >= v_minimo,
               'q1', case when c.total >= v_minimo then (
                 select coalesce(jsonb_object_agg(q1_decisao, n), '{}'::jsonb)
                   from (select q1_decisao, count(*) n from public.respostas
                          where atividade_id = a.id group by 1) s) end,
               'q2', case when c.total >= v_minimo then (
                 select coalesce(jsonb_object_agg(q2_resultados, n), '{}'::jsonb)
                   from (select q2_resultados, count(*) n from public.respostas
                          where atividade_id = a.id group by 1) s) end,
               'q3', case when c.total >= v_minimo then jsonb_build_object(
                 'marcadas', (select coalesce(jsonb_object_agg(item, n), '{}'::jsonb)
                                from (select item, count(*) n
                                        from public.respostas r, unnest(r.q3_conversa) item
                                       where r.atividade_id = a.id group by 1) s),
                 'nenhuma',  (select count(*) from public.respostas
                               where atividade_id = a.id and q3_nenhuma)) end,
               'q4', case when c.total >= v_minimo then (
                 select coalesce(jsonb_object_agg(q4_desvio, n), '{}'::jsonb)
                   from (select q4_desvio, count(*) n from public.respostas
                          where atividade_id = a.id group by 1) s) end
             ) as linha
        from public.atividades a
        join lateral (
          select count(*)::int as total from public.respostas r where r.atividade_id = a.id
        ) c on true
       where a.docente_id = v_docente
         and a.data between p_inicio and p_fim
    ) linhas;

  return v_linhas;
end;
$$;

revoke all on function public.exportacao_periodo(date, date) from public;
grant execute on function public.exportacao_periodo(date, date) to authenticated;
