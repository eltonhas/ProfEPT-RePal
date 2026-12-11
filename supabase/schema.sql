-- =====================================================================
-- RePAL — Registro Pedagógico de Atividades Laboratoriais
-- Esquema, políticas de acesso e funções
--
-- Aplicar no SQL Editor do Supabase, de uma vez, em projeto novo.
-- Ver prd.md § "Detalhes Técnicos" para a origem de cada decisão.
-- =====================================================================

create extension if not exists pgcrypto;

-- =====================================================================
-- 1. TABELAS
-- =====================================================================

create table public.atividades (
  id            uuid primary key default gen_random_uuid(),
  docente_id    uuid not null references auth.users(id) on delete cascade,

  componente    text not null check (length(trim(componente)) > 0),
  curso         text not null,
  laboratorio   text not null,
  data          date not null,
  n_estudantes  int  not null check (n_estudantes between 1 and 200),

  -- Eixo 1 — objeto do conhecimento
  e1_pergunta   text not null check (e1_pergunta  in ('docente','estudantes')),
  e1_garantido  text not null check (e1_garantido in ('sim','nao','em_parte')),

  -- Eixo 2 — temporalidade
  e2_recorte    text not null check (e2_recorte in ('processo','horario','caberia')),

  -- Eixo 3 — organização do espaço
  e3_configuracao text not null check (e3_configuracao in ('permitiu','adaptacao','impediu')),
  e3_supervisao   boolean not null,

  -- Eixo 4 — posição dos sujeitos
  e4_atuacao    text not null check (e4_atuacao  in ('bancadas','ponto','ambos')),
  e4_roteiro    text not null check (e4_roteiro  in ('docente','conjunto','sem')),
  e4_material   text not null check (e4_material in ('antes','estudantes')),
  e4_grupos     boolean not null,

  -- Eixo 5 — critério de validação
  e5_desvio     boolean not null,
  e5_tratamento text check (e5_tratamento in ('discutido','refizemos','registramos','sem_tempo')),
  e5_discussao  text not null check (e5_discussao in ('sim','em_parte','nao')),

  -- Relação com a escala industrial
  escala_industrial text not null
    check (escala_industrial in ('explicitada','nao_tratada','nao_aplica')),

  -- Dimensões formativas pretendidas: índices de 1 a 13
  dimensoes smallint[] not null default '{}'
    check (dimensoes <@ array[1,2,3,4,5,6,7,8,9,10,11,12,13]::smallint[]),

  roteiro_resumo    text,
  codigo_acesso     text not null unique check (codigo_acesso ~ '^[A-Z2-9]{8}$'),
  respostas_abertas boolean not null default true,
  criado_em         timestamptz not null default now(),

  -- O tratamento do desvio existe se e somente se houve desvio
  constraint e5_tratamento_coerente check (
    (e5_desvio = false and e5_tratamento is null) or
    (e5_desvio = true  and e5_tratamento is not null)
  )
);

create index atividades_docente_idx on public.atividades (docente_id, data desc);
create index atividades_codigo_idx  on public.atividades (codigo_acesso);
create index atividades_dimensoes_idx on public.atividades using gin (dimensoes);

-- ---------------------------------------------------------------------
-- Respostas dos estudantes.
-- ATENÇÃO: esta tabela não tem e não deve ganhar nenhum campo de
-- identificação do estudante. Sem nome, matrícula, e-mail, IP ou
-- identificador de dispositivo. Ver prd.md § "Regras que não podem ser
-- violadas", regra 3.
-- ---------------------------------------------------------------------

create table public.respostas (
  id            uuid primary key default gen_random_uuid(),
  atividade_id  uuid not null references public.atividades(id) on delete cascade,

  -- Os enunciados das cinco perguntas estão no PRD, requisito funcional 4.
  -- Toda opção tem saída para quem não lembra: resposta falsa é pior que ausência.

  q1_decisao    text not null check (q1_decisao in
                  ('roteiro_pronto','decidi_com_grupo','turma_montou','nao_sei')),

  q2_resultados text not null check (q2_resultados in
                  ('comparamos','entregamos','aula_acabou','nao_lembro')),

  -- Marcação múltipla: a prática pode tocar mais de um assunto. A opção
  -- "nenhuma delas" é registrada em coluna própria, e não como lista vazia,
  -- para que recusa deliberada não se confunda com ausência de resposta.
  q3_conversa   text[] not null default '{}'
                  check (q3_conversa <@ array['residuo','qualidade','quem_trabalha','custo']),
  q3_nenhuma    boolean not null,
  constraint q3_coerente check (
    (q3_nenhuma = true  and cardinality(q3_conversa) = 0) or
    (q3_nenhuma = false and cardinality(q3_conversa) > 0)),

  q4_desvio     text not null check (q4_desvio in
                  ('entender','repetimos','valor_referencia','nada_diferente','nao_lembro')),

  q5_para_que   text check (length(q5_para_que) <= 1000),

  criado_em     timestamptz not null default now()
);

create index respostas_atividade_idx on public.respostas (atividade_id);

-- =====================================================================
-- 2. ROW LEVEL SECURITY
-- =====================================================================

alter table public.atividades enable row level security;
alter table public.respostas  enable row level security;

-- --- atividades: o docente só alcança as suas ------------------------

create policy atividades_select_proprias on public.atividades
  for select to authenticated
  using (auth.uid() = docente_id);

create policy atividades_insert_proprias on public.atividades
  for insert to authenticated
  with check (auth.uid() = docente_id);

create policy atividades_update_proprias on public.atividades
  for update to authenticated
  using (auth.uid() = docente_id)
  with check (auth.uid() = docente_id);

-- Nenhuma política para o papel anon: o estudante não lê esta tabela.
-- Ele obtém os quatro campos de que precisa pela função
-- atividade_publica(). Se pudesse ler a linha, veria o que o docente
-- registrou antes de responder, e as respostas sairiam enviesadas.

-- --- respostas: ninguém lê a tabela; anônimo apenas insere -----------
--
-- Não há política de select em respostas, para papel nenhum. O docente lê as
-- respostas das suas atividades por respostas_agregadas() e retorno_periodo(),
-- que agregam e aplicam a regra das três respostas.
--
-- A tela do estudante promete que o docente vê só o conjunto da turma, nunca
-- uma resposta individual. Uma política de select em respostas, ainda que
-- limitada às atividades do próprio docente, deixaria essa promessa valendo
-- apenas para quem entra pela tela: com o próprio token, o docente pediria as
-- linhas de uma atividade com uma única resposta e a leria inteira pela API.

-- A checagem da coleta aberta passa por função com privilégio definido, e
-- não por um "exists" direto sobre atividades. A razão é concreta: a política
-- é avaliada com os privilégios de quem insere, e o papel anon não tem — nem
-- deve ter — acesso a atividades. Um "exists" direto faz todo envio de
-- estudante falhar com "permission denied for table atividades".
create or replace function public.coleta_aberta(p_atividade uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.atividades
     where id = p_atividade
       and respostas_abertas = true
  )
$$;

revoke all on function public.coleta_aberta(uuid) from public;
grant execute on function public.coleta_aberta(uuid) to anon, authenticated;

create policy respostas_insert_anonimo on public.respostas
  for insert to anon
  with check (public.coleta_aberta(atividade_id));

create policy respostas_insert_autenticado on public.respostas
  for insert to authenticated
  with check (public.coleta_aberta(atividade_id));

-- 1. O docente pode excluir as suas atividades -------------------------
--
-- A exclusão existe porque o RePAL é instrumento de uso voluntário, e não
-- sistema de avaliação: docente que não controla o próprio registro
-- registra com cautela, ou não registra. O custo é conhecido e aceito —
-- o registro que alguém mais quer apagar costuma ser o mais revelador, e
-- o acervo do campus fica sendo o que cada um aceita mostrar.
--
-- As respostas da turma caem junto, por on delete cascade. A interface
-- precisa dizer isso com todas as letras antes de confirmar.

create policy atividades_delete_proprias on public.atividades
  for delete to authenticated
  using (auth.uid() = docente_id);

grant delete on public.atividades to authenticated;

-- 2. A configuração pedagógica fica selada após a primeira resposta ----
--
-- O registro do docente é um dos lados de um confronto. Se ele pudesse
-- mudar o que registrou depois de ver as respostas da turma, a tela de
-- comparação perderia o sentido: daria para aproximar ou afastar os dois
-- lados, mesmo sem intenção. O valor da comparação depende de o registro
-- do docente estar fixo antes de a primeira resposta chegar.
--
-- Continuam editáveis: identificação (componente, curso, laboratório,
-- data, estudantes presentes), o resumo do roteiro e o estado da coleta.
-- A identificação não entra no confronto, e um erro no número de
-- presentes distorce a taxa de resposta; o resumo do roteiro é descrição
-- livre, que ninguém compara com nada.

create or replace function public.selar_configuracao()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_respostas int;
begin
  select count(*) into v_respostas
    from public.respostas
   where atividade_id = old.id;

  if v_respostas = 0 then
    return new;
  end if;

  if (new.e1_pergunta, new.e1_garantido, new.e2_recorte,
      new.e3_configuracao, new.e3_supervisao,
      new.e4_atuacao, new.e4_roteiro, new.e4_material, new.e4_grupos,
      new.e5_desvio, new.e5_tratamento, new.e5_discussao,
      new.escala_industrial, new.dimensoes)
     is distinct from
     (old.e1_pergunta, old.e1_garantido, old.e2_recorte,
      old.e3_configuracao, old.e3_supervisao,
      old.e4_atuacao, old.e4_roteiro, old.e4_material, old.e4_grupos,
      old.e5_desvio, old.e5_tratamento, old.e5_discussao,
      old.escala_industrial, old.dimensoes)
  then
    raise exception 'configuracao selada'
      using hint = 'A atividade já recebeu respostas. Só a identificação pode ser alterada.';
  end if;

  return new;
end;
$$;

drop trigger if exists atividades_selar_configuracao on public.atividades;

create trigger atividades_selar_configuracao
  before update on public.atividades
  for each row
  execute function public.selar_configuracao();

-- 3. Quantas respostas uma atividade já recebeu ------------------------
--
-- A interface precisa saber, antes de abrir a edição, se a configuração
-- já está selada, e precisa dizer quantas respostas a exclusão vai levar
-- junto. O docente não lê a tabela de respostas: lê esta contagem.

create or replace function public.contar_respostas(p_atividade uuid)
returns int
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::int
    from public.respostas r
    join public.atividades a on a.id = r.atividade_id
   where r.atividade_id = p_atividade
     and a.docente_id = auth.uid()
$$;

revoke all on function public.contar_respostas(uuid) from public;
grant execute on function public.contar_respostas(uuid) to authenticated;

-- Não existe política de select para anon: um estudante não vê o que os
-- colegas responderam. Ver prd.md § "Políticas de acesso".

-- --- privilégios de tabela ------------------------------------------
--
-- As políticas acima decidem QUAIS linhas cada papel alcança; os
-- privilégios abaixo decidem SE ele alcança a tabela. Os dois são
-- necessários, e o Supabase pode conceder privilégios por padrão em
-- public: declará-los aqui torna o esquema completo por si e imune a
-- mudança nessa configuração.
--
-- Nem anon nem authenticated recebem select em respostas: as respostas saem
-- agregadas, por função. O estudante lê o que precisa por atividade_publica().

grant usage on schema public to anon, authenticated;
grant select, insert, update on public.atividades to authenticated;
grant insert on public.respostas to anon, authenticated;

-- =====================================================================
-- 3. FUNÇÕES
-- =====================================================================

-- --- 3.1 Dados mínimos da atividade, para o formulário do estudante --

create or replace function public.atividade_publica(p_codigo text)
returns table (
  id          uuid,
  componente  text,
  laboratorio text,
  data        date
)
language sql
security definer
set search_path = public
stable
as $$
  select a.id, a.componente, a.laboratorio, a.data
    from public.atividades a
   where a.codigo_acesso = upper(trim(p_codigo))
     and a.respostas_abertas = true;
$$;

revoke all on function public.atividade_publica(text) from public;
grant execute on function public.atividade_publica(text) to anon, authenticated;

-- --- 3.2 Respostas agregadas, com o mínimo de três -------------------
-- A regra do mínimo vive aqui, e não na interface, porque regra de
-- privacidade que vive no front-end é sugestão. Ver prd.md § "Regras
-- que não podem ser violadas", regra 4.

create or replace function public.respostas_agregadas(p_atividade uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_docente uuid;
  v_total   int;
  v_minimo  constant int := 3;
begin
  select docente_id into v_docente
    from public.atividades
   where id = p_atividade;

  if v_docente is null or v_docente is distinct from auth.uid() then
    raise exception 'sem permissao';
  end if;

  select count(*) into v_total
    from public.respostas
   where atividade_id = p_atividade;

  if v_total < v_minimo then
    return jsonb_build_object('total', v_total, 'liberado', false);
  end if;

  return jsonb_build_object(
    'total',    v_total,
    'liberado', true,
    'q1', (select jsonb_object_agg(q1_decisao, n)    from (select q1_decisao,    count(*) n from public.respostas where atividade_id = p_atividade group by 1) s),
    'q2', (select jsonb_object_agg(q2_resultados, n) from (select q2_resultados, count(*) n from public.respostas where atividade_id = p_atividade group by 1) s),
    -- q3 é marcação múltipla: as marcações são contadas item a item, e quem
    -- respondeu "nenhuma delas" é contado à parte.
    'q3', jsonb_build_object(
            'marcadas', (select coalesce(jsonb_object_agg(item, n), '{}'::jsonb)
                           from (select item, count(*) n
                                   from public.respostas r, unnest(r.q3_conversa) item
                                  where r.atividade_id = p_atividade
                                  group by 1) s),
            'nenhuma',  (select count(*) from public.respostas
                          where atividade_id = p_atividade and q3_nenhuma)),
    'q4', (select jsonb_object_agg(q4_desvio, n)     from (select q4_desvio,     count(*) n from public.respostas where atividade_id = p_atividade group by 1) s),
    'abertas', (
      select coalesce(jsonb_agg(q5_para_que order by random()), '[]'::jsonb)
        from public.respostas
       where atividade_id = p_atividade
         and q5_para_que is not null
         and length(trim(q5_para_que)) > 0
    )
  );
end;
$$;

revoke all on function public.respostas_agregadas(uuid) from public;
grant execute on function public.respostas_agregadas(uuid) to authenticated;

-- --- 3.3 Acervo, sem identificação do docente -----------------------
-- Não devolve docente_id nem id: a prática fica disponível e quem a
-- conduziu não fica exposto. Ver prd.md § "Requisitos Funcionais", item 8.

create or replace function public.acervo(
  p_laboratorio text     default null,
  p_componente  text     default null,
  p_dimensao    smallint default null
)
returns table (
  componente        text,
  curso             text,
  laboratorio       text,
  data              date,
  e1_pergunta       text,
  e1_garantido      text,
  e2_recorte        text,
  e3_configuracao   text,
  e4_atuacao        text,
  e4_roteiro        text,
  e4_material       text,
  e4_grupos         boolean,
  e5_discussao      text,
  escala_industrial text,
  dimensoes         smallint[],
  roteiro_resumo    text
)
language sql
security definer
set search_path = public
stable
as $$
  select a.componente, a.curso, a.laboratorio, a.data,
         a.e1_pergunta, a.e1_garantido, a.e2_recorte, a.e3_configuracao,
         a.e4_atuacao, a.e4_roteiro, a.e4_material, a.e4_grupos,
         a.e5_discussao, a.escala_industrial, a.dimensoes, a.roteiro_resumo
    from public.atividades a
   where (p_laboratorio is null or a.laboratorio = p_laboratorio)
     and (p_componente  is null or a.componente ilike '%' || p_componente || '%')
     and (p_dimensao    is null or p_dimensao = any (a.dimensoes))
   order by a.data desc;
$$;

revoke all on function public.acervo(text, text, smallint) from public;
grant execute on function public.acervo(text, text, smallint) to authenticated;

-- =====================================================================
-- 4. VERIFICAÇÃO PÓS-INSTALAÇÃO
-- =====================================================================
-- Rodar com a chave anônima, fora do SQL Editor, e confirmar que:
--   select de atividades  -> vazio ou erro
--   select de respostas   -> vazio ou erro
--   insert em respostas   -> funciona com coleta aberta
--   insert em respostas   -> falha com coleta encerrada
--   atividade_publica()   -> devolve só quatro campos
-- Ver tasks.md item 1.9.

-- ---------------------------------------------------------------------
-- retorno_periodo(): o retorno de um período, para o docente
-- ---------------------------------------------------------------------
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

-- ---------------------------------------------------------------------
-- exportacao_periodo(): uma linha por atividade, para planilha
-- ---------------------------------------------------------------------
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

-- ---------------------------------------------------------------------
-- contagens_do_docente(): quantas respostas cada atividade recebeu
-- ---------------------------------------------------------------------
--
-- A lista de atividades precisa do número para dizer "aguardando" ou
-- "3 respostas". Como não há select em respostas para ninguém, o número
-- vem daqui. Número, nunca conteúdo: saber quantas respostas chegaram não
-- revela nenhuma delas.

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
