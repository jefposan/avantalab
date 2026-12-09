# Checkout público Aline — 3.4.0.92

## Escopo autorizado

O responsável aprovou a simulação e autorizou explicitamente concluir a abertura pública, incluindo botões de compra nos produtos, em uma única publicação do PWA. Não executar pagamento real. A Gestão e os demais projetos não serão publicados nesta entrega.

## Preparação e testes

Base oficial: origin/main 0a4df62. PADRÃO AVANTA 1.25.0. Conta Aline conferida aprovada; dois webhooks ativos e sem penalidades. Credencial existente permanece no cofre, exclusivamente no servidor. A carteira pública é validada contra a emissora ativa; permissões do responsável e módulo são conferidas a cada leitura. Dados do catálogo e preços não são confiados ao navegador.

Foram aprovados 110 testes, os cinco testes do pacote PWA, verificação de tipos e os verificadores PADRÃO AVANTA e Ava. Cobertura inclui preço do servidor, autorização, origem, estoque transacional, idempotência, carteira, webhooks, falhas de prontidão e cancelamento técnico. Os botões Novo/Saldão foram verificados no navegador local e abrem as formas de pagamento. A simulação não utiliza credenciais de produção.

As flags públicas foram preparadas somente no projeto PWA para a próxima publicação; a configuração privada foi removida. O deployment anterior permanece fechado até a promoção do novo. O gate de build realiza emissão/cancelamento de checkout técnico Pix e cartão sem cliente nem pedido de estoque e exige zero pagamentos. Falha bloqueia a publicação.

## Compartilhamento e reversão

PWA contém catálogo, recursos e APIs próprios. Gestão mantém autenticação, concessões, OAuth e entrada existente. Banco, estoque e cofre continuam compartilhados. Nenhuma migração ou nova publicação da Gestão é necessária. Rotas antigas com consumidores foram preservadas.

Reversão: restaurar o deployment dpl_HApqRugmof35rXZVsvxUxhapykCN (3.4.0.90, checkout fechado) e desativar as flags públicas para builds futuros. Preservar webhooks e resolver de carteiras para conciliar pedidos eventualmente existentes. Não remover chaves nem desconectar contas.

## Resultado da publicação

Pendente de envio pelo pipeline oficial e confirmação da promoção. Este registro será atualizado com o deployment e a auditoria pública após o build.
