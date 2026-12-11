-- RePAL — retorno do período (tarefa 5.1)
-- Rode este arquivo inteiro no editor SQL do Supabase.

-- --- 1. Fechar a leitura direta da tabela de respostas ----------------
--
-- A regra das três respostas vive dentro de respostas_agregadas(). Com a
-- política abaixo, ela valia apenas para quem entrava pela tela: um docente
-- com o próprio token podia pedir as linhas de uma atividade com uma única
-- resposta e lê-la inteira pela API. A tela do estudante promete que isso não
-- acontece, e a promessa precisa valer no banco.
--
-- Nada no aplicativo lê respostas direto: o estudante apenas insere, e a
-- contagem e o agregado passam por função com privilégio definido.

drop policy if exists respostas_select_das_proprias on public.respostas;
revoke select on public.respostas from authenticated;

-- --- 2. O retorno do período -----------------------------------------
--
-- Dois conjuntos convivem aqui, e eles não têm o mesmo denominador.
--
-- O que vem do registro do docente — distribuições por eixo, dimensões
-- marcadas e dimensões nunca marcadas — considera todas as atividades do
-- período. É o dado dele, sobre o próprio trabalho.
--
-- O que vem da turma — discussão relatada e respostas abertas — considera
-- apenas as atividades com três respostas ou mais. Se as atividades abaixo do
-- limite entrassem, bastaria subtrair o que as telas de atividade já mostram
-- para isolar o resto; com uma única atividade abaixo do limite, esse resto é
-- a resposta que a regra esconde.

create or replace function public.retorno_periodo(p_inicio date, p_fim date)
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_docente uuid := auth.uid();
  v_minimo  constant int := 3;
  -- Os treze campos de configuração pedagógica, na ordem dos cinco eixos.
  v_campos  constant text[] := array[
    'e1_pergunta', 'e1_garantido',
    'e2_recorte',
    'e3_configuracao', 'e3_supervisao',
    'e4_atuacao', 'e4_roteiro', 'e4_material', 'e4_grupos',
    'e5_desvio', 'e5_tratamento', 'e5_discussao',
    'escala_industrial'
  ];
  v_resultado jsonb;
begin
  if v_docente is null then
    raise exception 'sem permissao';
  end if;

  if p_inicio is null or p_fim is null or p_inicio > p_fim then
    raise exception 'periodo invalido';
  end if;

  with periodo as (
    -- As atividades do período, cada uma com a sua contagem de respostas.
    select a.id,
           a.dimensoes,
           a.e5_discussao = 'sim' as previu,
           to_jsonb(a) as linha,
           (select count(*) from public.respostas r where r.atividade_id = a.id) as respostas
      from public.atividades a
     where a.docente_id = v_docente
       and a.data between p_inicio and p_fim
  ),
  totais as (
    select count(*)::int as total,
           count(*) filter (where respostas >= v_minimo)::int as base
      from periodo
  ),
  -- A distribuição de cada eixo sai de uma única consulta, e não de treze
  -- blocos iguais: a linha da atividade é convertida em pares campo/valor e os
  -- pares são contados. Acrescentar um campo de configuração é acrescentar um
  -- nome na lista v_campos acima.
  pares as (
    select par.key as campo, par.value as valor, count(*) as n
      from periodo p, jsonb_each_text(p.linha) par
     where par.key = any (v_campos)
       and par.value is not null
     group by 1, 2
  ),
  eixos as (
    select coalesce(jsonb_object_agg(campo, valores), '{}'::jsonb) as j
      from (select campo, jsonb_object_agg(valor, n) as valores from pares group by campo) s
  ),
  dimensoes as (
    select coalesce(jsonb_object_agg(d::text, n), '{}'::jsonb) as j
      from (select d, count(*) as n from periodo p, unnest(p.dimensoes) d group by 1) s
  ),
  -- As dimensões que nenhuma atividade do período marcou. Com o período vazio
  -- a lista sairia com as treze, o que leria como achado onde não houve
  -- registro nenhum: nesse caso ela vem vazia e a tela mostra estado vazio.
  ausentes as (
    select coalesce(jsonb_agg(i order by i), '[]'::jsonb) as j
      from generate_series(1, 13) i
     where (select total from totais) > 0
       and not ((select j from dimensoes) ? i::text)
  ),
  -- A comparação olha as mesmas atividades dos dois lados. Do lado do docente,
  -- as que registraram discussão coletiva. Do lado da turma, as em que metade
  -- ou mais das respostas marcou que compararam os resultados e discutiram.
  discussao as (
    select count(*) filter (where p.previu)::int as previstas,
           count(*) filter (where c.comparamos * 2 >= p.respostas)::int as relatadas
      from periodo p
      join lateral (
        select count(*) filter (where r.q2_resultados = 'comparamos') as comparamos
          from public.respostas r
         where r.atividade_id = p.id
      ) c on true
     where p.respostas >= v_minimo
  ),
  abertas as (
    select coalesce(jsonb_agg(r.q5_para_que order by random()), '[]'::jsonb) as j
      from public.respostas r
      join periodo p on p.id = r.atividade_id
     where p.respostas >= v_minimo
       and r.q5_para_que is not null
       and length(trim(r.q5_para_que)) > 0
  )
  select jsonb_build_object(
           'inicio',                p_inicio,
           'fim',                   p_fim,
           'total_atividades',      t.total,
           'atividades_na_base',    t.base,
           'atividades_aguardando', t.total - t.base,
           'eixos',                 e.j,
           'dimensoes',             dm.j,
           'dimensoes_ausentes',    au.j,
           'discussao', jsonb_build_object(
             'base',      t.base,
             'previstas', d.previstas,
             'relatadas', d.relatadas),
           'abertas',               ab.j)
    into v_resultado
    from totais t, eixos e, dimensoes dm, ausentes au, discussao d, abertas ab;

  return v_resultado;
end;
$$;

revoke all on function public.retorno_periodo(date, date) from public;
grant execute on function public.retorno_periodo(date, date) to authenticated;
