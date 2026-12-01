-- Um orçamento pode originar um pedido e uma OS, uma vez para cada tipo.
drop index public.vendas_operacoes_conversao_uidx;
create unique index vendas_operacoes_conversao_uidx
  on public.vendas_operacoes (empresa_id, convertido_de_id, tipo)
  where convertido_de_id is not null;
