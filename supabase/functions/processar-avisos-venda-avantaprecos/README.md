# Avisos de venda do AvantaPreços

A migração `20261210180000_avantaprecos_sale_push` cria as inscrições e a fila
isoladas. Publicar a função com `--no-verify-jwt`, pois ela autentica o segredo
de execução no próprio handler. Reutilizar as chaves VAPID da Gestão. Configurar
o mesmo segredo aleatório em `AVANTAPRECOS_SALE_PUSH_CRON_SECRET` e no Vault do banco sob o nome
`avantaprecos_sale_push_cron`. Após publicar a função, ativar o agendamento com
`supabase/operations/ativar_avisos_venda_avantaprecos.sql`.

O teste local emula a entrega e a abertura com nenhuma janela do PWA ativa.
Para validar o transporte real até o celular, é necessário um ambiente de teste
HTTPS com o PWA instalado, a migração e a função com credenciais VAPID.
