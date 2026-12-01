-- Concessão individual. Cadastros existentes continuam com o vínculo nulo.
alter table public.recebimentos_colaboradores add column ponto_funcionario_id uuid
  references public.ponto_funcionarios(id) on delete set null;

create index recebimentos_colaboradores_ponto_idx
  on public.recebimentos_colaboradores (ponto_funcionario_id)
  where ponto_funcionario_id is not null;

-- Uma conta que usa apenas o Ponto não herda acesso às cobranças pela RLS.
create or replace function public.recebimentos_e_colaborador(p_empresa_id uuid)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.recebimentos_colaboradores c
    join public.empresa_modulos m on m.empresa_id = c.empresa_id
      and m.modulo_id = 'recebimentos_presencial' and m.ativo
    where c.empresa_id = p_empresa_id and c.user_id = auth.uid() and c.ativo
      and (c.pode_recebimentos or c.pode_servicos or c.pode_agendamentos)
  )
$$;

create function public.ponto_funcionario_de_campo(p_ator uuid, p_empresa uuid)
returns uuid language sql stable security invoker set search_path = ''
as $$
  select f.user_id
  from public.recebimentos_colaboradores c
  join public.ponto_funcionarios f on f.id = c.ponto_funcionario_id
    and f.empresa_id = c.empresa_id and f.cpf = c.cpf and f.ativo
  join public.usuarios_empresa u on u.user_id = f.user_id
    and u.empresa_id = f.empresa_id and u.perfil = 'funcionario_ponto' and u.status = 'ativo'
  where c.user_id = p_ator and c.empresa_id = p_empresa and c.ativo
    and exists (select 1 from public.empresa_modulos m where m.empresa_id = p_empresa and m.modulo_id = 'ponto' and m.ativo)
    and exists (select 1 from public.empresa_modulos m where m.empresa_id = p_empresa and m.modulo_id = 'recebimentos_presencial' and m.ativo)
$$;

revoke all on function public.ponto_funcionario_de_campo(uuid, uuid) from public, anon, authenticated;
grant execute on function public.ponto_funcionario_de_campo(uuid, uuid) to service_role;

create function public.ponto_registrar_de_campo(
  p_ator uuid, p_empresa uuid, p_funcionario uuid, p_tipo text,
  p_lat double precision, p_lng double precision, p_precisao double precision,
  p_dispositivo text, p_sessao_facial text, p_exigir_facial boolean
) returns table (id uuid, registrado_em timestamptz)
language plpgsql security invoker set search_path = ''
as $$
declare
  v_config public.ponto_config%rowtype;
  v_raio integer;
  v_distancia double precision;
  v_facial uuid;
  v_registro public.ponto_registros%rowtype;
  v_dia date := (now() at time zone 'America/Sao_Paulo')::date;
  v_escala smallint[];
begin
  if p_funcionario is null or public.ponto_funcionario_de_campo(p_ator, p_empresa) is distinct from p_funcionario then
    raise exception using errcode = '42501', message = 'Acesso ao Controle de ponto indisponível.';
  end if;
  select * into v_config from public.ponto_config where empresa_id = p_empresa;
  if v_config.latitude is null or v_config.longitude is null then
    raise exception using errcode = '22023', message = 'Peça ao gestor para configurar o local da empresa.';
  end if;
  v_raio := least(10000, greatest(1, coalesce(nullif(v_config.raio_m, 0), 100)));
  if not coalesce(p_lat between -90 and 90 and p_lng between -180 and 180
      and p_precisao between 0 and greatest(v_raio, 100), false) then
    raise exception using errcode = '22023', message = 'Confira a precisão da localização e tente novamente.';
  end if;
  v_distancia := 12742000 * asin(sqrt(least(1,
    sin(radians(p_lat - v_config.latitude) / 2)^2
    + cos(radians(v_config.latitude)) * cos(radians(p_lat)) * sin(radians(p_lng - v_config.longitude) / 2)^2
  )));
  if v_distancia > v_raio then
    raise exception using errcode = '22023', message = 'Aproxime-se do local autorizado para registrar o ponto.';
  end if;
  -- Serializa novas marcações integradas do mesmo funcionário; um reenvio
  -- da mesma etapa no mesmo dia devolve o comprovante já registrado.
  select f.dias_trabalho into v_escala from public.ponto_funcionarios f
    where f.empresa_id = p_empresa and f.user_id = p_funcionario for update;
  if cardinality(v_escala) > 0 and not (extract(dow from v_dia)::smallint = any(v_escala)) then
    raise exception using errcode = '22023', message = 'Hoje não é um dia previsto na sua escala.';
  end if;
  select r.* into v_registro from public.ponto_registros r
    where r.empresa_id = p_empresa and r.user_id = p_funcionario and r.dia = v_dia and r.tipo = p_tipo
    order by r.registrado_em limit 1;
  if found then
    return query select v_registro.id, v_registro.registrado_em;
    return;
  end if;
  if p_exigir_facial then
    select v.id into v_facial from public.ponto_facial_verificacoes v
    where v.empresa_id = p_empresa and v.funcionario_user_id = p_funcionario
      and v.sessao_provedor_id = p_sessao_facial and v.tipo = 'marcacao'
      and v.status = 'aprovada' and v.ponto_registro_id is null
      and v.concluido_em > now() - interval '5 minutes'
    for update;
    if v_facial is null then
      raise exception using errcode = '22023', message = 'Confirme sua identidade novamente para registrar o ponto.';
    end if;
  end if;
  -- Os gatilhos de funcionário ativo, auditoria e REP-P são os mesmos do Ponto.
  insert into public.ponto_registros (empresa_id, user_id, tipo, latitude, longitude, precisao_m, dispositivo, distancia_m)
  values (p_empresa, p_funcionario, p_tipo, p_lat, p_lng, p_precisao, left(p_dispositivo, 512), v_distancia)
  returning * into v_registro;
  if v_facial is not null then
    update public.ponto_facial_verificacoes set ponto_registro_id = v_registro.id
    where ponto_facial_verificacoes.id = v_facial;
  end if;
  return query select v_registro.id, v_registro.registrado_em;
end;
$$;

revoke all on function public.ponto_registrar_de_campo(uuid, uuid, uuid, text, double precision, double precision, double precision, text, text, boolean) from public, anon, authenticated;
grant execute on function public.ponto_registrar_de_campo(uuid, uuid, uuid, text, double precision, double precision, double precision, text, text, boolean) to service_role;
