begin;

alter table public.vendas_operacoes drop constraint vendas_operacoes_composicao_check;
alter table public.vendas_operacoes add constraint vendas_operacoes_composicao_check check (
  case when pagamento_retrato @> '{"bonified":true}'::jsonb then
    tipo = 'pedido' and canal = 'vendas' and total = 0
    and pagamento_retrato @> '{"method":"","installments":0,"firstDueDate":""}'::jsonb
    and coalesce(
      pagamento_retrato->'referenceTotal' = to_jsonb(round(
        subtotal_bruto - desconto_itens - desconto_geral + frete + seguro + outras_despesas, 2
      )), false
    )
  else
    total = round(subtotal_bruto - desconto_itens - desconto_geral + frete + seguro + outras_despesas, 2)
  end
);

commit;
