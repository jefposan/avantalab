-- Comunicados gerais são gravados pela API administrativa com empresa_id nulo.
-- As regras existentes continuam protegendo o conteúdo de cada empresa.
drop policy if exists vendas_mobile_novidades_gerais_leitura on public.vendas_mobile_conteudos;
create policy vendas_mobile_novidades_gerais_leitura
  on public.vendas_mobile_conteudos for select to authenticated
  using (ativo and pagina = 'novidades' and empresa_id is null);
