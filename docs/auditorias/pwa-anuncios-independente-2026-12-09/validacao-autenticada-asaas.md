# Validação autenticada e conexão Asaas — 3.4.0.85

09/12/2026. PADRÃO AVANTA 1.25.0. Base oficial consultada na rede: 5565bf183adce6716c4cfb94cd6da5a1b8f0b442 (3.4.0.84). Checkout compartilhado preservado.

## Sessão real na Gestão

O responsável autenticou a sessão no navegador. Testes executados pela interface da Gestão em produção, sem extrair tokens ou senhas:

- Seleção de Saldão Aline como Gestor Master, entrada pelo menu em Anúncios Marketplace e retorno ao Dashboard, conservando a sessão.
- Quatro contas JEFF, ADRIANO, ALINE e CIDY apresentadas como conectadas; sem renovar, desconectar ou pedir login OAuth.
- 243 produtos cadastrados; 162 produtos/496 anúncios e 296 vendas Online apresentados no momento da consulta.
- Estoque Saldão: 81 produtos; busca pelo EAN 7899882313963 retorna Escova Rotativa Mondial ERB-01. Ficha mostra Online 2, Saldão 5, total 7 unidades, referência R$ 190,00.
- Edição de cadastro aberta com dados existentes e cancelada sem gravação. Consulta de vendas diretas (102 registros apresentados), incluindo confirmadas/canceladas, operacional.
- Troca para Kaminoke, Administrador: nenhum módulo disponível no menu. Não recebeu o módulo nem os dados de Saldão. Perfil Saldão Aline restaurado.
- A preparação de anúncio aberta originalmente em outra aba foi preservada.

Esses testes reais cobrem consulta, navegação, isolamento de empresa e abertura/cancelamento de formulário. Não foi criada/cancelada venda, movimentado estoque nem emitida/paga cobrança em produção para testar a separação. A sessão disponível não tem vínculo de operador no Saldão; essa matriz foi validada em testes automatizados com dependências simuladas, usando o autorizador real.

## Pendência local recuperada

A fonte temporária original de 3.4.0.38 não estava mais disponível. Recuperado o conteúdo dos comandos e da entrega registrados no chat “MKT PLACE 03/12/26 - PWA”, aplicado e revisado contra a main atual. Não foi copiado um snapshot antigo por cima da main.

- Identificação automática de carteira única pela chave, exigindo conta aprovada.
- Nova credencial criptografada em `cofre_integracoes`, finalidade `chave-api-em-preparacao`. A finalidade emissora `chave-api-pix` não é alterada.
- Rejeição da carteira já em uso como nova conta; chave não retorna ao navegador.
- Webhooks Pix/cartão no host independente, criados com `interrupted: true`, sem duplicar avisos existentes nem ativar filas. Falta de configuração/capacidade ou falha do provedor é informada.
- Confirmação agradece a compra, orienta retirada/envio e mantém o pedido no link do WhatsApp. Não envia mensagem automaticamente.
- Aviso prévio sobre prazo/modalidade/custo da entrega no formulário de pagamento.

API própria de recebimento movida para `app/modules/ofertas/recebimento-api.ts`, com entrada no PWA independente. A Gestão mantém compatibilidade por encaminhamento explícito, autenticação/permissões e OAuth compartilhados. A cópia de rota sai dos builds da Gestão com a flag ativa e não entra no pacote de Anúncios. Interface de configuração é publicada em Anúncios Marketplace. Não há chaves copiadas para outros projetos.

## Validações locais

17 testes Asaas passaram: identificação da conta, preparação dos webhooks, permissões, isolamento, preservação da emissora e confirmação idempotente com banco de teste. Cinco testes do serviço passaram. Build do PWA independente aprovado com a rota própria de recebimento. TypeScript da main gerado com `next typegen` antes da verificação; ausência inicial de RouteContext resolvida pela geração oficial de tipos. Primeiro build bloqueado por DNS do sandbox para Google Fonts; compilação com rede autorizada passou.

## Simulação local do comprador

Produto fictício, CPF fictício e simulador local sem chaves Asaas: seleção de cartão, formulário, aprovação simulada e retorno apresentaram “Pagamento confirmado”, orientação de retirada/envio e link WhatsApp contendo o pedido. Nenhuma mensagem foi enviada.

A inspeção visual revelou que o Tailwind do pacote não varria os componentes compartilhados fora de sua raiz: o popup estava sem camada fixa. O pacote passou a declarar `@source` explícito para os componentes oficiais e a interface do PWA, sem copiá-los. Correção validada novamente antes da publicação.

## Gate completo e base oficial

A execução completa identificou três falhas reproduzidas em uma exportação limpa da main 3.4.0.84: duas em `listing-product-identity` (transpilação do Map em alvo ES5 e expectativa antiga do motivo de pausa) e uma em `publication-error-interface` (a confirmação passou a ser fornecida por propriedade ao componente de múltiplas contas). Atualizados somente os testes para o alvo ES2022 e os contratos já presentes na main; mantidas as verificações de estado, erro e preservação de dados.

## Publicação e reversão

Preview corrigido `dpl_FBKXp3ac6L527XNKPbjev25Zu8Hg`, READY, em https://avanta-saldao-aline-nks3gg0qu-jeff-projetos.vercel.app . Fonte 735b9f4. Validado no navegador: busca/ficha da escova com os mesmos saldos Online 2/Saldão 5 e referência R$ 190,00 vistos autenticados na Gestão; quatro links existentes de anúncio; documentos da loja e popup com camada `position: fixed` e largura 480 px. Checkout público ausente. A preparação de credencial não foi acionada no preview: o servidor conserva bloqueio para produção ou sandbox dedicado. Testes da API utilizam o autorizador real com serviços simulados.

Flag `SALDAO_ASAAS_AJUSTES_PRODUCAO=1` criada somente no projeto PWA/production, sem copiar nem alterar os segredos existentes. Não ativa checkout, filas ou carteira. Pendente: integração, publicação e conferência autenticada da API encaminhada.

Publicar primeiro PWA e interface de Anúncios; publicar Gestão uma vez para acrescentar o encaminhamento da API de recebimento. Não é necessário publicar Gestão nas futuras alterações internas do PWA. Reversão por novo commit e pipeline oficial ou flag desativada/recompilação das rotas de compatibilidade. Nenhuma migração nova, exclusão de conta ou ativação de checkout nesta entrega.

## Limites da integração financeira

Checkout público permanece desligado. Aprovação e conexão da nova conta PJ, validação de evento real dessa conta e ativação como emissora continuam etapas posteriores. Não foi usado/pago o piloto antigo da conta Jefferson. Alerta de produto vendido, fluxo completo de entrega e estorno Asaas, citados no histórico como lacunas ainda não implementadas, não são apresentados como concluídos por esta recuperação da conexão.

Referência do contrato de criação com fila interrompida: https://docs.asaas.com/reference/criar-novo-webhook .
