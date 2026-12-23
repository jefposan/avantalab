# Avisos de venda do AvantaPreços

O título dos avisos identifica a origem. APP Saldão indica uma venda vinculada ao checkout Asaas de produção, por Pix ou cartão. Para ativar o rótulo no envio, a atualização da função Edge acompanha a entrega do AvantaPreços.

A migração `20261210180000_avantaprecos_sale_push` cria as inscrições e a fila
isoladas. Publicar a função com a verificação JWT padrão e reutilizar as
chaves VAPID da Gestão. Configurar o JWT público legado no Vault como
`avantaprecos_sale_push_anon_jwt`. Configurar o mesmo segredo aleatório em
`AVANTAPRECOS_SALE_PUSH_CRON_SECRET` e no Vault como
`avantaprecos_sale_push_cron`. O agendamento envia o JWT no cabeçalho
`Authorization` e o segredo exclusivo em `x-avanta-cron-secret`. Após publicar a função, ativar o agendamento com
`supabase/operations/ativar_avisos_venda_avantaprecos.sql`.

O teste local emula a entrega e a abertura com nenhuma janela do PWA ativa.
Para validar o transporte real até o celular, é necessário um ambiente de teste
HTTPS com o PWA instalado, a migração e a função com credenciais VAPID.

A migração `20261210190000_avantaprecos_direct_sale_push` inclui vendas diretas,
inclusive reservas convertidas em venda. Em uma atualização, publicar primeiro
a versão compatível do processador e a rota de detalhe do AvantaPreços antes
de ativar o gatilho para vendas diretas.
