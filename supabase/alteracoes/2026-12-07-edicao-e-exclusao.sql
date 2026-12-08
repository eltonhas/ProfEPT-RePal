-- =====================================================================
-- Alteração de 07/12/2026 — edição e exclusão da atividade
--
-- Aplicar no SQL Editor do Supabase, uma vez, em projeto que já tenha o
-- schema.sql instalado. O schema.sql foi atualizado junto: projeto novo
-- não precisa deste arquivo.
-- =====================================================================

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
