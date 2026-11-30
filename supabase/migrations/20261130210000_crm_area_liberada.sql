-- Amplia o catálogo de áreas conhecidas sem mudar concessões já gravadas.
begin;
alter table public.usuarios_empresa
  drop constraint usuario_areas_conhecidas,
  add constraint usuario_areas_conhecidas check (
    modulos_liberados is null or modulos_liberados <@ array[
      'ponto','vendas_mobile','recebimentos_presencial','projetos','custos','vendas','marketplaces','crm'
    ]::text[]
  );
commit;
