-- Aplicar somente após confirmar que o código com CRM está no domínio oficial.
update public.modulos
   set disponivel = true
 where id = 'crm';
