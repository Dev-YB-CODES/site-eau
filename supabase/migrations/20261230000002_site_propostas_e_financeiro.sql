-- Fases 2, 4 e 5: conteúdo do site, propostas, treinamentos, financeiro e área do cliente.

create type public.situacao_publicacao as enum ('rascunho', 'publicado');
create type public.situacao_proposta as enum ('rascunho', 'enviada', 'aceita', 'recusada');
create type public.situacao_turma as enum ('aberta', 'concluida', 'cancelada');

create table public.servicos (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  titulo text not null check (char_length(btrim(titulo)) between 2 and 80),
  resumo text not null check (char_length(resumo) between 5 and 240),
  descricao text not null check (char_length(descricao) between 5 and 6000),
  ordem integer not null default 0,
  situacao public.situacao_publicacao not null default 'rascunho'
);
insert into public.servicos (slug, titulo, resumo, descricao, ordem, situacao) values
  ('projetos-arquitetonicos', 'Projetos arquitetônicos',
   'Projeto de arquitetura do levantamento à entrega, com imagens em 3D para você ver antes de construir.',
   E'Fazemos o projeto arquitetônico da sua casa, comércio ou reforma.\n\nO trabalho segue etapas: levantamento, estudo preliminar, anteprojeto, projeto legal, projeto executivo e entrega. As imagens em 3D ajudam a decidir antes de a obra começar.', 1, 'publicado'),
  ('engenharia', 'Engenharia',
   'Projetos de engenharia para obras novas, reformas e ampliações.',
   E'Desenvolvemos projetos de engenharia para obras novas, reformas e ampliações.\n\nConte o que você precisa construir e o endereço da obra. A partir daí definimos quais projetos são necessários.', 2, 'publicado'),
  ('desenho-tecnico', 'Desenho técnico',
   'Desenhos técnicos de arquitetura e engenharia, para aprovação ou execução.',
   E'Preparamos desenhos técnicos de arquitetura e engenharia, para aprovação ou para a execução da obra.', 3, 'publicado'),
  ('acompanhamento-de-obras', 'Acompanhamento de obras',
   'Visitas técnicas para conferir se a obra segue o projeto.',
   E'Visitamos a obra para conferir se a execução segue o projeto e registramos o que precisa ser corrigido.', 4, 'publicado');

create table public.portfolio (
  id uuid primary key default gen_random_uuid(),
  projeto_id uuid references public.projetos (id),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  titulo text not null check (char_length(btrim(titulo)) between 2 and 120),
  tipo text not null check (char_length(btrim(tipo)) between 2 and 80),
  local text check (char_length(local) <= 120),
  area_m2 numeric(10, 2) check (area_m2 > 0),
  ano integer check (ano between 1900 and 2200),
  descricao text check (char_length(descricao) <= 6000),
  link_3d text check (link_3d ~ '^https://' and char_length(link_3d) <= 500),
  destaque boolean not null default false,
  situacao public.situacao_publicacao not null default 'rascunho',
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index portfolio_projeto_idx on public.portfolio (projeto_id);

create table public.portfolio_imagens (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolio (id),
  caminho text not null unique,
  descricao text not null check (char_length(btrim(descricao)) between 2 and 200),
  em_3d boolean not null default false,
  ordem integer not null default 0,
  constraint imagens_caminho_do_item check (caminho ~ ('^' || portfolio_id::text || '/[0-9a-f-]{36}[.]jpg$'))
);
create index portfolio_imagens_idx on public.portfolio_imagens (portfolio_id, ordem);

create table public.cursos (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  titulo text not null check (char_length(btrim(titulo)) between 2 and 120),
  resumo text not null check (char_length(resumo) between 5 and 240),
  descricao text check (char_length(descricao) <= 6000),
  carga_horaria integer not null check (carga_horaria between 1 and 1000),
  situacao public.situacao_publicacao not null default 'rascunho'
);

create table public.turmas (
  id uuid primary key default gen_random_uuid(),
  curso_id uuid not null references public.cursos (id),
  inicio date not null,
  fim date not null,
  horario text check (char_length(horario) <= 120),
  local text check (char_length(local) <= 200),
  instrutor text check (char_length(instrutor) <= 120),
  vagas integer check (vagas between 1 and 1000),
  situacao public.situacao_turma not null default 'aberta',
  check (fim >= inicio)
);
create index turmas_curso_idx on public.turmas (curso_id, inicio desc);

create table public.inscricoes (
  id uuid primary key default gen_random_uuid(),
  turma_id uuid not null references public.turmas (id),
  nome text not null check (char_length(btrim(nome)) between 2 and 120),
  email text check (char_length(email) <= 200),
  telefone text check (telefone ~ '^[0-9]{10,11}$'),
  presenca integer check (presenca between 0 and 100),
  cancelada boolean not null default false,
  criado_em timestamptz not null default now()
);
comment on column public.inscricoes.presenca is 'Percentual. O certificado exige 75 ou mais e turma concluída.';
create index inscricoes_turma_idx on public.inscricoes (turma_id);

create table public.propostas (
  id uuid primary key default gen_random_uuid(),
  numero text not null unique,
  cliente_id uuid not null references public.clientes (id),
  projeto_id uuid references public.projetos (id),
  titulo text not null check (char_length(btrim(titulo)) between 2 and 160),
  condicoes text check (char_length(condicoes) <= 4000),
  validade date,
  situacao public.situacao_proposta not null default 'rascunho',
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index propostas_cliente_idx on public.propostas (cliente_id);
create index propostas_projeto_idx on public.propostas (projeto_id);

create table public.proposta_itens (
  id uuid primary key default gen_random_uuid(),
  proposta_id uuid not null references public.propostas (id),
  descricao text not null check (char_length(btrim(descricao)) between 2 and 500),
  valor_centavos bigint not null check (valor_centavos between 1 and 100000000000),
  criado_em timestamptz not null default now()
);
create index proposta_itens_idx on public.proposta_itens (proposta_id);

create table public.parcelas (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes (id),
  projeto_id uuid references public.projetos (id),
  proposta_id uuid references public.propostas (id),
  descricao text not null check (char_length(btrim(descricao)) between 2 and 200),
  valor_centavos bigint not null check (valor_centavos between 1 and 100000000000),
  vencimento date not null,
  pago_em date,
  cancelada boolean not null default false,
  criado_em timestamptz not null default now()
);
create index parcelas_vencimento_idx on public.parcelas (vencimento) where pago_em is null and not cancelada;
create index parcelas_cliente_idx on public.parcelas (cliente_id);
create index parcelas_projeto_idx on public.parcelas (projeto_id);
create index parcelas_proposta_idx on public.parcelas (proposta_id);

create table public.despesas (
  id uuid primary key default gen_random_uuid(),
  projeto_id uuid references public.projetos (id),
  descricao text not null check (char_length(btrim(descricao)) between 2 and 200),
  valor_centavos bigint not null check (valor_centavos between 1 and 100000000000),
  data date not null,
  cancelada boolean not null default false,
  criado_em timestamptz not null default now()
);
create index despesas_data_idx on public.despesas (data desc);
create index despesas_projeto_idx on public.despesas (projeto_id);

create table public.acessos_cliente (
  id uuid primary key references auth.users (id) on delete restrict,
  cliente_id uuid not null references public.clientes (id),
  nome text not null check (char_length(btrim(nome)) between 2 and 120),
  email text not null unique check (email = lower(email)),
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);
create index acessos_cliente_idx on public.acessos_cliente (cliente_id);

create function private.numerar_proposta() returns trigger
language plpgsql security definer set search_path = ''
as $$ begin new.numero := private.proximo_codigo('P-', 'public.propostas', 'numero'); return new; end $$;
create trigger propostas_numerar before insert on public.propostas
  for each row execute function private.numerar_proposta();

-- Proposta enviada é documento: só volta a mudar se for reaberta como rascunho; aceita não muda mais.
create function private.proteger_proposta() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  new.numero := old.numero;
  if old.situacao = 'aceita'
     or (new.situacao = 'aceita' and coalesce(current_setting('eau.aceite', true), '') <> 'sim')
     or (old.situacao <> 'rascunho' and (new.cliente_id, new.titulo, new.condicoes, new.validade)
         is distinct from (old.cliente_id, old.titulo, old.condicoes, old.validade)) then
    raise exception 'Esta proposta não pode ser alterada.' using errcode = '23514';
  end if;
  new.atualizado_em := now();
  return new;
end $$;
create trigger propostas_proteger before update on public.propostas
  for each row execute function private.proteger_proposta();

do $$
declare t text;
begin
  foreach t in array array['servicos', 'portfolio', 'portfolio_imagens', 'cursos', 'turmas', 'inscricoes', 'propostas',
    'proposta_itens', 'parcelas', 'despesas', 'acessos_cliente'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update on public.%I to authenticated, service_role', t);
    execute format('create trigger %I after insert or update or delete on public.%I
      for each row execute function private.registrar_historico()', t || '_historico', t);
  end loop;
  -- Escritório edita tudo destas tabelas.
  foreach t in array array['servicos', 'cursos', 'turmas', 'inscricoes', 'propostas', 'parcelas', 'despesas'] loop
    execute format('create policy criar on public.%I for insert to authenticated with check ((select private.eh_escritorio()))', t);
    execute format('create policy alterar on public.%I for update to authenticated
      using ((select private.eh_escritorio())) with check ((select private.eh_escritorio()))', t);
  end loop;
  foreach t in array array['propostas', 'proposta_itens', 'parcelas', 'despesas'] loop
    execute format('create policy ver on public.%I for select to authenticated using ((select private.eh_escritorio()))', t);
  end loop;
  foreach t in array array['servicos', 'cursos', 'turmas', 'inscricoes', 'portfolio', 'portfolio_imagens'] loop
    execute format('create policy ver on public.%I for select to authenticated using ((select private.atende_clientes()))', t);
  end loop;
end $$;
create trigger portfolio_atualizar before update on public.portfolio
  for each row execute function private.marcar_atualizacao();

-- Visitante do site: só o que está publicado.
grant select on public.servicos, public.portfolio_imagens, public.cursos, public.turmas to anon;
grant select (id, slug, titulo, tipo, local, area_m2, ano, descricao, link_3d, destaque, situacao, atualizado_em) on public.portfolio to anon;
create policy publico on public.servicos for select to anon using (situacao = 'publicado');
create policy publico on public.portfolio for select to anon using (situacao = 'publicado');
create policy publico on public.cursos for select to anon using (situacao = 'publicado');
create policy publico on public.portfolio_imagens for select to anon
  using (portfolio_id in (select id from public.portfolio where situacao = 'publicado'));
create policy publico on public.turmas for select to anon
  using (situacao = 'aberta' and curso_id in (select id from public.cursos where situacao = 'publicado'));

-- Portfólio: o responsável técnico sugere (rascunho); o escritório publica.
create function private.edita_portfolio(s public.situacao_publicacao) returns boolean
language sql stable security definer set search_path = ''
as $$ select private.eh_escritorio() or (coalesce(private.funcao_atual() = 'responsavel_tecnico', false) and s = 'rascunho') $$;
create policy criar on public.portfolio for insert to authenticated with check (private.edita_portfolio(situacao));
create policy alterar on public.portfolio for update to authenticated
  using (private.edita_portfolio(situacao)) with check (private.edita_portfolio(situacao));
grant delete on public.portfolio_imagens, public.proposta_itens to authenticated;
create policy criar on public.portfolio_imagens for insert to authenticated
  with check (exists (select 1 from public.portfolio p where p.id = portfolio_id and private.edita_portfolio(p.situacao)));
create policy alterar on public.portfolio_imagens for update to authenticated
  using (exists (select 1 from public.portfolio p where p.id = portfolio_id and private.edita_portfolio(p.situacao)));
create policy tirar on public.portfolio_imagens for delete to authenticated
  using (exists (select 1 from public.portfolio p where p.id = portfolio_id and private.edita_portfolio(p.situacao)));

create policy criar on public.proposta_itens for insert to authenticated
  with check (exists (select 1 from public.propostas p where p.id = proposta_id and p.situacao = 'rascunho'));
create policy tirar on public.proposta_itens for delete to authenticated
  using (exists (select 1 from public.propostas p where p.id = proposta_id and p.situacao = 'rascunho'));
revoke update on public.proposta_itens from authenticated;

create policy ver on public.acessos_cliente for select to authenticated
  using ((select private.eh_escritorio()) or id = (select auth.uid()));
create policy criar on public.acessos_cliente for insert to authenticated with check ((select private.eh_administrador()));
create policy alterar on public.acessos_cliente for update to authenticated
  using ((select private.eh_administrador())) with check ((select private.eh_administrador()));

-- Aceite: cria o projeto (se ainda não houver) e as parcelas mensais.
create function public.aceitar_proposta(p_id uuid, p_tipo uuid, p_parcelas integer, p_vencimento date) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare p public.propostas; total bigint; parte bigint; proj uuid;
begin
  if not private.eh_escritorio() then raise exception 'Sem permissão.' using errcode = '42501'; end if;
  if p_parcelas not between 1 and 60 or p_vencimento is null then
    raise exception 'Confira as parcelas.' using errcode = '23514';
  end if;
  select * into p from public.propostas where id = p_id for update;
  select sum(valor_centavos) into total from public.proposta_itens where proposta_id = p_id;
  if p.id is null or p.situacao <> 'enviada' or coalesce(total, 0) < p_parcelas then
    raise exception 'A proposta precisa estar enviada e ter itens.' using errcode = '23514';
  end if;
  proj := p.projeto_id;
  if proj is null then
    insert into public.projetos (nome, cliente_id, tipo_id, inicio)
    values (p.titulo, p.cliente_id, p_tipo, (now() at time zone 'America/Sao_Paulo')::date) returning id into proj;
  end if;
  parte := total / p_parcelas;
  insert into public.parcelas (cliente_id, projeto_id, proposta_id, descricao, valor_centavos, vencimento)
  select p.cliente_id, proj, p.id, format('%s, parcela %s de %s', p.numero, i, p_parcelas),
    parte + case when i = 1 then total - parte * p_parcelas else 0 end,
    (p_vencimento + make_interval(months => i - 1))::date
  from generate_series(1, p_parcelas) i;
  perform set_config('eau.aceite', 'sim', true);
  update public.propostas set situacao = 'aceita', projeto_id = proj where id = p_id;
  perform set_config('eau.aceite', '', true);
  return proj;
end $$;

create function public.resumo_financeiro(p_mes date) returns jsonb
language sql stable security invoker set search_path = ''
as $$
  with limites as (
    select date_trunc('month', p_mes)::date as de, (date_trunc('month', p_mes) + interval '1 month')::date as ate,
      (now() at time zone 'America/Sao_Paulo')::date as hoje
  )
  select jsonb_build_object(
    'a_receber', coalesce((select sum(valor_centavos) from public.parcelas, limites
      where pago_em is null and not cancelada and vencimento >= de and vencimento < ate), 0),
    'recebido', coalesce((select sum(valor_centavos) from public.parcelas, limites
      where not cancelada and pago_em >= de and pago_em < ate), 0),
    'atrasado', coalesce((select sum(valor_centavos) from public.parcelas, limites
      where pago_em is null and not cancelada and vencimento < hoje), 0),
    'despesas', coalesce((select sum(valor_centavos) from public.despesas, limites
      where not cancelada and data >= de and data < ate), 0))
$$;

-- Área do cliente: só estes campos saem, nunca observações internas.
create function private.cliente_atual() returns uuid
language sql stable security definer set search_path = ''
as $$ select cliente_id from public.acessos_cliente where id = (select auth.uid()) and ativo $$;

create function public.area_cliente() returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', p.id, 'codigo', p.codigo, 'nome', p.nome, 'situacao', p.situacao, 'prazo', p.prazo,
    'etapas', (select coalesce(jsonb_agg(jsonb_build_object('nome', e.nome, 'situacao', e.situacao) order by e.ordem), '[]')
      from public.etapas e where e.projeto_id = p.id),
    'arquivos', (select coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'nome', a.nome, 'revisao', a.revisao, 'criado_em', a.criado_em)
      order by a.criado_em desc), '[]')
      from public.arquivos a where a.projeto_id = p.id and a.liberado_cliente and a.pronto and not a.arquivado)
  ) order by p.criado_em desc), '[]')
  from public.projetos p where p.cliente_id = (select private.cliente_atual()) and p.situacao <> 'cancelado'
$$;

-- A pessoa ativou duas etapas e ainda não digitou o código nesta sessão?
create function public.precisa_codigo() returns boolean
language sql stable security definer set search_path = ''
as $$
  select (select auth.jwt()) ->> 'aal' is distinct from 'aal2' and exists (
    select 1 from auth.mfa_factors f where f.user_id = (select auth.uid()) and f.status = 'verified')
$$;

create function public.arquivo_do_cliente(p_id uuid) returns table (nome text, caminho text, url_externa text)
language sql stable security definer set search_path = ''
as $$
  select a.nome, a.caminho, a.url_externa from public.arquivos a join public.projetos p on p.id = a.projeto_id
  where a.id = p_id and a.liberado_cliente and a.pronto and not a.arquivado
    and p.cliente_id = (select private.cliente_atual()) and p.situacao <> 'cancelado'
$$;

revoke all on all functions in schema private from public;
grant execute on all functions in schema private to authenticated, service_role;
revoke execute on function private.proximo_codigo(text, regclass, text) from authenticated;
revoke all on function public.converter_contato(uuid), public.excluir_contato(uuid), public.importar_projetos(jsonb),
  public.aceitar_proposta(uuid, uuid, integer, date), public.resumo_financeiro(date), public.area_cliente(),
  public.arquivo_do_cliente(uuid), public.precisa_codigo() from public, anon;
grant execute on function public.converter_contato(uuid), public.excluir_contato(uuid), public.importar_projetos(jsonb),
  public.aceitar_proposta(uuid, uuid, integer, date), public.resumo_financeiro(date), public.area_cliente(),
  public.arquivo_do_cliente(uuid), public.precisa_codigo() to authenticated;

-- Arquivos: "arquivos" é privado e só abre por link temporário criado no servidor; "portfolio" é público.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('arquivos', 'arquivos', false, 26214400, null),
  ('portfolio', 'portfolio', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);
