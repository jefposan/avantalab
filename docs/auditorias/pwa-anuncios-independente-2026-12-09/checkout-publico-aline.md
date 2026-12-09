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

Publicado e promovido automaticamente em 09/12/2026 às 17:19 (São Paulo): `dpl_GEsNgHwU3QiM7hQhhNiovMEckyUV`, source main `89781e2582f1b602dfd238c0ccd0722459e24782`. Identificação visível conferida no recibo oficial: **3.4.0.92 — PWA de ofertas: liberar compras Pix e cartão com Asaas Aline**. Alias `avanta-saldao-aline.vercel.app` aponta para esse deployment READY.

O primeiro build (`dpl_4Gojm2yoGrRasAhtL8bRr7fLp44F`) foi bloqueado antes da publicação: Asaas retornou 400 `invalid_object`, pois faltava uma chave Pix na conta. Nenhum checkout foi criado nessa tentativa. Foi cadastrada uma chave aleatória na conta Aline pela interface autenticada, com registro confirmado. O mesmo código foi reenviado pelo pipeline oficial; houve somente uma promoção/publicação efetiva do PWA.

No build aprovado, Asaas confirmou emissão e cancelamento dos checkouts técnicos PIX e CREDIT_CARD, com zero pagamentos e nenhuma reserva de estoque. Conta, permissões e webhooks passaram na checagem. O teste técnico não executa o pagamento nem substitui a confirmação de uma venda real pelo webhook.

Após propagação do alias: 74/74 verificações aprovadas, catálogo idêntico com 107 ofertas nos dois endereços, flags públicas Pix/cartão/fatura ativas, consulta com empresa injetada ignorada e nenhum campo privado exposto. Navegador de produção confirmou Comprar novo, Comprar Saldão, seleção Pix e formulário de comprador, seleção cartão e parcelas de 1 a 10 com taxas carregadas. Não foram enviados nome/CPF fictícios ao Asaas nem criado pedido real. Galeria, manifesto, SW, ativos próprios, documentos, APIs, Gestão e entradas dos módulos existentes passaram na auditoria.

Agendador confirmado no projeto PWA, vinculado ao deployment publicado, a cada cinco minutos; chamada sem autenticação retorna 401. Consulta Vercel desde o início da entrega: zero builds na Gestão, Anúncios e AvantaPreços. Nenhuma nova publicação da Gestão foi necessária.

Evidências: `checkout-publico-rotas.json`, `checkout-publico-isolamento.json` e `checkout-publico-gate.log` neste diretório. A cópia da auditoria inicial imediatamente após a promoção recebeu o catálogo antigo durante propagação; a repetição após estabilização confirmou checkout ativo nos dois endereços e aprovação integral.

